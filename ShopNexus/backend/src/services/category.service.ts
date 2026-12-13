import { prisma } from "../config/database";

export const categoryService = {
  async list() {
    return prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
      },
      orderBy: { name: "asc" },
    });
  },
};
