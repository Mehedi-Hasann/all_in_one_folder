import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/appError";

const cartWithItemsInclude = {
  items: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          isActive: true,
        },
      },
    },
  },
} as const;

export const cartService = {
  async getCartForOrder(userId: string) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: cartWithItemsInclude,
    });

    if (!cart) {
      throw new AppError(404, "Cart not found");
    }

    if (cart.items.length === 0) {
      throw new AppError(400, "Cart is empty");
    }

    return cart;
  },

  async clearCart(cartId: string, tx: Prisma.TransactionClient) {
    await tx.cartItem.deleteMany({ where: { cartId } });
  },
};
