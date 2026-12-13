import { Prisma } from "@prisma/client";
import { OrderStatus, Role } from "../types/enums";
import { prisma } from "../config/database";
import { canTransition } from "../config/orderStatus";
import { AppError } from "../utils/appError";
import { AuthUser } from "../types/rbac";
import { cartService } from "./cart.service";
import {
  CreateOrderInput,
  ListOrdersQuery,
  UpdateOrderStatusInput,
} from "../validators/order.validator";

const orderSelect = {
  id: true,
  userId: true,
  status: true,
  total: true,
  shippingName: true,
  shippingEmail: true,
  shippingPhone: true,
  shippingAddress: true,
  shippingCity: true,
  shippingZip: true,
  shippingCountry: true,
  createdAt: true,
  updatedAt: true,
  items: {
    select: {
      id: true,
      productId: true,
      name: true,
      price: true,
      quantity: true,
      product: {
        select: { slug: true, imageUrl: true },
      },
    },
  },
  user: {
    select: { id: true, name: true, email: true },
  },
} satisfies Prisma.OrderSelect;

const customerOrderSelect = {
  id: true,
  status: true,
  total: true,
  shippingName: true,
  shippingEmail: true,
  shippingPhone: true,
  shippingAddress: true,
  shippingCity: true,
  shippingZip: true,
  shippingCountry: true,
  createdAt: true,
  updatedAt: true,
  items: {
    select: {
      id: true,
      productId: true,
      name: true,
      price: true,
      quantity: true,
      product: {
        select: { slug: true, imageUrl: true },
      },
    },
  },
} satisfies Prisma.OrderSelect;

function assertOrderAccess(order: { userId: string }, user: AuthUser): void {
  if (user.role === Role.CUSTOMER && order.userId !== user.id) {
    throw new AppError(403, "You do not have permission to view this order");
  }
}

export const orderService = {
  async create(userId: string, input: CreateOrderInput) {
    const cart = await cartService.getCartForOrder(userId);

    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new AppError(
          400,
          `Product "${item.product.name}" is no longer available`
        );
      }
      if (item.product.stock < item.quantity) {
        throw new AppError(
          409,
          `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}`
        );
      }
    }

    const total = cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const order = await prisma.$transaction(async (tx) => {
      for (const item of cart.items) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
            isActive: true,
          },
          data: { stock: { decrement: item.quantity } },
        });

        if (updated.count === 0) {
          throw new AppError(
            409,
            `Insufficient stock for "${item.product.name}"`
          );
        }
      }

      const created = await tx.order.create({
        data: {
          userId,
          status: OrderStatus.PENDING,
          total,
          shippingName: input.shippingName,
          shippingEmail: input.shippingEmail,
          shippingPhone: input.shippingPhone,
          shippingAddress: input.shippingAddress,
          shippingCity: input.shippingCity,
          shippingZip: input.shippingZip,
          shippingCountry: input.shippingCountry,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              name: item.product.name,
              price: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        select: customerOrderSelect,
      });

      await cartService.clearCart(cart.id, tx);

      return created;
    });

    return order;
  },

  async listForCustomer(userId: string, query: ListOrdersQuery) {
    const where: Prisma.OrderWhereInput = { userId };

    if (query.status) {
      where.status = query.status;
    }

    const skip = (query.page - 1) * query.limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        select: customerOrderSelect,
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit,
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit) || 1,
      },
    };
  },

  async listAll(query: ListOrdersQuery) {
    const where: Prisma.OrderWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    const skip = (query.page - 1) * query.limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        select: orderSelect,
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit,
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit) || 1,
      },
    };
  },

  async getById(orderId: string, user: AuthUser) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: orderSelect,
    });

    if (!order) {
      throw new AppError(404, "Order not found");
    }

    assertOrderAccess(order, user);

    if (user.role === Role.CUSTOMER) {
      const { user: _user, userId: _userId, ...customerView } = order;
      return customerView;
    }

    return order;
  },

  async updateStatus(orderId: string, input: UpdateOrderStatusInput) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { select: { productId: true, quantity: true } },
      },
    });

    if (!order) {
      throw new AppError(404, "Order not found");
    }

    if (order.status === input.status) {
      throw new AppError(400, `Order is already ${input.status}`);
    }

    if (!canTransition(order.status, input.status)) {
      throw new AppError(
        400,
        `Cannot transition order from ${order.status} to ${input.status}`
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (
        order.status === OrderStatus.PENDING &&
        input.status === OrderStatus.CANCELLED
      ) {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status: input.status },
        select: orderSelect,
      });
    });

    return updated;
  },
};
