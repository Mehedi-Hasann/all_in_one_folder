import { z } from "zod";

export const createCheckoutSchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
});

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
