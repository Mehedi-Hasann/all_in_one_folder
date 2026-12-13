import { OrderStatus } from "../types/enums";
import Stripe from "stripe";
import { prisma } from "../config/database";
import { env } from "../config/env";
import { getStripe, getStripeWebhookSecret } from "../config/stripe";
import { AppError } from "../utils/appError";
import { CreateCheckoutInput } from "../validators/payment.validator";

async function getPendingOrderForCustomer(orderId: string, userId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        select: {
          name: true,
          price: true,
          quantity: true,
        },
      },
    },
  });

  if (!order) {
    throw new AppError(404, "Order not found");
  }

  if (order.userId !== userId) {
    throw new AppError(403, "You do not have permission to pay for this order");
  }

  if (order.status !== OrderStatus.PENDING) {
    throw new AppError(
      400,
      `Order cannot be paid. Current status: ${order.status}`
    );
  }

  if (order.total <= 0) {
    throw new AppError(400, "Order total must be greater than zero");
  }

  return order;
}

async function markOrderPaid(
  orderId: string,
  stripeSessionId: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });

    if (!order) {
      console.error(`[Stripe] Order not found: ${orderId}`);
      return;
    }

    if (order.status === OrderStatus.PAID) {
      return;
    }

    if (order.status !== OrderStatus.PENDING) {
      console.warn(
        `[Stripe] Ignoring payment for order ${orderId} with status ${order.status}`
      );
      return;
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.PAID,
        stripeSessionId,
      },
    });
  });
}

export const paymentService = {
  async createCheckoutSession(userId: string, input: CreateCheckoutInput) {
    const order = await getPendingOrderForCustomer(input.orderId, userId);
    const stripe = getStripe();

    if (order.stripeSessionId) {
      try {
        const existingSession = await stripe.checkout.sessions.retrieve(
          order.stripeSessionId
        );

        if (existingSession.status === "open" && existingSession.url) {
          return {
            checkoutUrl: existingSession.url,
            sessionId: existingSession.id,
            orderId: order.id,
          };
        }
      } catch {
        // Session no longer exists — create a new one below
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: order.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: item.price,
          product_data: {
            name: item.name,
          },
        },
      })),
      metadata: {
        orderId: order.id,
        userId: order.userId,
      },
      client_reference_id: order.id,
      customer_email: order.shippingEmail,
      success_url: `${env.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.FRONTEND_URL}/checkout/cancel?order_id=${order.id}`,
    });

    if (!session.url) {
      throw new AppError(500, "Failed to create Stripe checkout session");
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
    });

    return {
      checkoutUrl: session.url,
      sessionId: session.id,
      orderId: order.id,
    };
  },

  async handleWebhook(rawBody: Buffer, signature: string | undefined) {
    if (!signature) {
      throw new AppError(400, "Missing Stripe signature header");
    }

    const stripe = getStripe();
    const webhookSecret = getStripeWebhookSecret();

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret
      );
    } catch {
      throw new AppError(400, "Invalid Stripe webhook signature");
    }

    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(
          event.data.object as Stripe.Checkout.Session
        );
        break;

      case "checkout.session.async_payment_succeeded":
        await handleCheckoutSessionCompleted(
          event.data.object as Stripe.Checkout.Session
        );
        break;

      case "checkout.session.async_payment_failed":
        console.warn(
          `Async payment failed for session: ${(event.data.object as Stripe.Checkout.Session).id}`
        );
        break;

      default:
        break;
    }

    return { received: true };
  },
};

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
): Promise<void> {
  if (session.payment_status !== "paid") {
    return;
  }

  const orderId =
    session.metadata?.orderId ?? session.client_reference_id ?? undefined;

  if (!orderId) {
    console.error(
      `[Stripe] checkout.session.completed missing orderId. Session: ${session.id}`
    );
    return;
  }

  if (
    session.metadata?.orderId &&
    session.client_reference_id &&
    session.metadata.orderId !== session.client_reference_id
  ) {
    console.error(
      `[Stripe] Order reference mismatch for session ${session.id}`
    );
    return;
  }

  await markOrderPaid(orderId, session.id);
}
