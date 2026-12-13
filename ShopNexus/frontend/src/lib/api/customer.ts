import { apiClient } from "./client";
import { ApiResponse } from "@/types";

export interface CustomerOverview {
  welcome: string;
  cart: { id: string | null; itemCount: number };
  orders: { total: number };
}

export async function getCustomerOverview() {
  const { data } = await apiClient.get<ApiResponse<CustomerOverview>>(
    "/customer/overview"
  );
  return data.data;
}
