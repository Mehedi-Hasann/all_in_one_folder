import { apiClient } from "./client";
import { AdminOverview, ApiResponse } from "@/types";

export async function getAdminOverview() {
  const { data } = await apiClient.get<ApiResponse<AdminOverview>>(
    "/admin/overview"
  );
  return data.data;
}
