import { apiClient } from "./client";
import { ApiResponse, CheckoutSession } from "@/types";

export async function createCheckout(orderId: string) {
  const { data } = await apiClient.post<ApiResponse<CheckoutSession>>(
    "/payments/checkout",
    { orderId }
  );
  return data.data;
}
