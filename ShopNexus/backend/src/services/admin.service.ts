import { prisma } from "../config/database";

export const adminService = {
  async getOverview() {
    const [userCount, customerCount, adminCount, orderCount, productCount] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: "CUSTOMER" } }),
        prisma.user.count({ where: { role: "ADMIN" } }),
        prisma.order.count(),
        prisma.product.count({ where: { isActive: true } }),
      ]);

    return {
      users: { total: userCount, customers: customerCount, admins: adminCount },
      orders: { total: orderCount },
      products: { active: productCount },
    };
  },
};
