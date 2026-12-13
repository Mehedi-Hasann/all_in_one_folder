import { ORDER_STATUS_VALUES } from "../types/enums";
import { z } from "zod";

export const createOrderSchema = z.object({
  shippingName: z.string().trim().min(2).max(100),
  shippingEmail: z.string().trim().toLowerCase().email(),
  shippingPhone: z.string().trim().min(7).max(20),
  shippingAddress: z.string().trim().min(5).max(200),
  shippingCity: z.string().trim().min(2).max(100),
  shippingZip: z.string().trim().min(3).max(20),
  shippingCountry: z.string().trim().min(2).max(2).default("US"),
});

export const listOrdersSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(ORDER_STATUS_VALUES).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES, {
    errorMap: () => ({ message: "Invalid order status" }),
  }),
});

export const orderIdParamSchema = z.object({
  id: z.string().uuid("Invalid order ID"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type OrderIdParam = z.infer<typeof orderIdParamSchema>;
