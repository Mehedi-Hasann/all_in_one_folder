import { apiClient } from "./client";
import {
  ApiResponse,
  Order,
  OrderStatus,
  PaginatedResponse,
} from "@/types";

export interface CreateOrderData {
  shippingName: string;
  shippingEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingZip: string;
  shippingCountry?: string;
}

export async function createOrder(payload: CreateOrderData) {
  const { data } = await apiClient.post<ApiResponse<Order>>("/orders", payload);
  return data.data;
}

export async function getMyOrders(params?: {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}) {
  const { data } = await apiClient.get<PaginatedResponse<Order>>("/orders", {
    params,
  });
  return data;
}

export async function getOrder(id: string) {
  const { data } = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`);
  return data.data;
}

export async function getAllOrders(params?: {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}) {
  const { data } = await apiClient.get<PaginatedResponse<Order>>(
    "/orders/admin/all",
    { params }
  );
  return data;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const { data } = await apiClient.patch<ApiResponse<Order>>(
    `/orders/${id}/status`,
    { status }
  );
  return data.data;
}
