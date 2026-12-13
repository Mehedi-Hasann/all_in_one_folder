import Stripe from "stripe";
import { env } from "./env";
import { AppError } from "../utils/appError";

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!env.STRIPE_SECRET_KEY) {
    throw new AppError(
      503,
      "Payment service is not configured. Set STRIPE_SECRET_KEY."
    );
  }

  if (!stripeClient) {
    stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-08-27.basil",
      typescript: true,
    });
  }

  return stripeClient;
}

export function getStripeWebhookSecret(): string {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(
      503,
      "Stripe webhook is not configured. Set STRIPE_WEBHOOK_SECRET."
    );
  }

  return env.STRIPE_WEBHOOK_SECRET;
}
