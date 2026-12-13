import { apiClient } from "./client";
import {
  ApiResponse,
  PaginatedResponse,
  Product,
} from "@/types";

export interface ProductListParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  sortBy?: "price" | "createdAt" | "name";
  sortOrder?: "asc" | "desc";
}

export interface CreateProductData {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  imageUrl: string;
  imageId?: string;
  isActive?: boolean;
}

export async function getProducts(params?: ProductListParams) {
  const { data } = await apiClient.get<PaginatedResponse<Product>>(
    "/products",
    { params }
  );
  return data;
}

export async function getProduct(slug: string) {
  const { data } = await apiClient.get<ApiResponse<Product>>(
    `/products/${slug}`
  );
  return data.data;
}

export async function createProduct(payload: CreateProductData) {
  const { data } = await apiClient.post<ApiResponse<Product>>(
    "/products",
    payload
  );
  return data.data;
}

export async function updateProduct(
  id: string,
  payload: Partial<CreateProductData>
) {
  const { data } = await apiClient.put<ApiResponse<Product>>(
    `/products/${id}`,
    payload
  );
  return data.data;
}

export async function deleteProduct(id: string) {
  const { data } = await apiClient.delete<ApiResponse<Product>>(
    `/products/${id}`
  );
  return data.data;
}
