import { prisma } from "../config/database";
import { AppError } from "../utils/appError";

export const customerService = {
  async getOverview(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        cart: {
          select: {
            id: true,
            _count: { select: { items: true } },
          },
        },
        _count: { select: { orders: true } },
      },
    });

    if (!user) {
      throw new AppError(404, "User not found");
    }

    return {
      welcome: `Hello, ${user.name}`,
      cart: {
        id: user.cart?.id ?? null,
        itemCount: user.cart?._count.items ?? 0,
      },
      orders: {
        total: user._count.orders,
      },
    };
  },
};
