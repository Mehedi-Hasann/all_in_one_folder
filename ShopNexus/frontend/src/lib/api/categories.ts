import { apiClient } from "./client";
import { ApiResponse, Category } from "@/types";

export async function getCategories() {
  const { data } = await apiClient.get<ApiResponse<Category[]>>("/categories");
  return data.data;
}
