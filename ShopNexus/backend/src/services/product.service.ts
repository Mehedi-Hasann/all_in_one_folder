import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/appError";
import { generateUniqueSlug } from "../utils/slugify";
import { uploadService } from "./upload.service";
import {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
} from "../validators/product.validator";

const productSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  stock: true,
  imageUrl: true,
  isActive: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: { id: true, name: true, slug: true },
  },
} satisfies Prisma.ProductSelect;

async function ensureCategoryExists(categoryId: string): Promise<void> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!category) {
    throw new AppError(404, "Category not found");
  }
}

async function generateProductSlug(
  name: string,
  excludeId?: string
): Promise<string> {
  return generateUniqueSlug(name, async (slug) => {
    const existing = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    return Boolean(existing && existing.id !== excludeId);
  });
}

function buildListWhere(query: ListProductsQuery): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (query.category) {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        query.category
      );

    where.category = isUuid
      ? { id: query.category }
      : { slug: query.category };
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
    ];
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {};
    if (query.minPrice !== undefined) where.price.gte = query.minPrice;
    if (query.maxPrice !== undefined) where.price.lte = query.maxPrice;
  }

  return where;
}

export const productService = {
  async list(query: ListProductsQuery) {
    const where = buildListWhere(query);
    const skip = (query.page - 1) * query.limit;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        select: productSelect,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit) || 1,
      },
    };
  },

  async getBySlug(slug: string) {
    const product = await prisma.product.findFirst({
      where: { slug, isActive: true },
      select: productSelect,
    });

    if (!product) {
      throw new AppError(404, "Product not found");
    }

    return product;
  },

  async create(input: CreateProductInput) {
    await ensureCategoryExists(input.categoryId);

    const slug = await generateProductSlug(input.name);

    const product = await prisma.product.create({
      data: {
        name: input.name,
        slug,
        description: input.description,
        price: input.price,
        stock: input.stock,
        categoryId: input.categoryId,
        imageUrl: input.imageUrl,
        imageId: input.imageId,
        isActive: input.isActive,
      },
      select: productSelect,
    });

    return product;
  },

  async update(id: string, input: UpdateProductInput) {
    const existing = await prisma.product.findUnique({
      where: { id },
      select: { id: true, name: true, imageId: true },
    });

    if (!existing) {
      throw new AppError(404, "Product not found");
    }

    if (input.categoryId) {
      await ensureCategoryExists(input.categoryId);
    }

    const data: Prisma.ProductUpdateInput = { ...input };

    if (input.name) {
      data.slug = await generateProductSlug(input.name, id);
    }

    if (
      input.imageId &&
      existing.imageId &&
      input.imageId !== existing.imageId
    ) {
      await uploadService.deleteImage(existing.imageId).catch(() => undefined);
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      select: productSelect,
    });

    return product;
  },

  async remove(id: string) {
    const existing = await prisma.product.findUnique({
      where: { id },
      select: { id: true, isActive: true },
    });

    if (!existing) {
      throw new AppError(404, "Product not found");
    }

    if (!existing.isActive) {
      throw new AppError(400, "Product is already inactive");
    }

    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false },
      select: productSelect,
    });

    return product;
  },
};
