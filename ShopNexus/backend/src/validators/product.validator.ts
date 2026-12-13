import { z } from "zod";

export const listProductsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  category: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  sortBy: z.enum(["price", "createdAt", "name"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000),
  price: z.coerce
    .number()
    .int("Price must be in cents (whole number)")
    .positive("Price must be greater than 0"),
  stock: z.coerce.number().int().min(0).default(0),
  categoryId: z.string().uuid("Invalid category ID"),
  imageUrl: z.string().url("Invalid image URL"),
  imageId: z.string().trim().min(1).optional(),
  isActive: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const productSlugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(220)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid product slug"),
});

export const productIdParamSchema = z.object({
  id: z.string().uuid("Invalid product ID"),
});

export type ListProductsQuery = z.infer<typeof listProductsSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductSlugParam = z.infer<typeof productSlugParamSchema>;
export type ProductIdParam = z.infer<typeof productIdParamSchema>;
