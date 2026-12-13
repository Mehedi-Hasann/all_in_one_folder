import { apiClient } from "./client";
import { ApiResponse, AuthTokens, User } from "@/types";

export async function login(email: string, password: string) {
  const { data } = await apiClient.post<ApiResponse<AuthTokens>>("/auth/login", {
    email,
    password,
  });
  return data.data;
}

export async function register(
  name: string,
  email: string,
  password: string
) {
  const { data } = await apiClient.post<ApiResponse<AuthTokens>>(
    "/auth/register",
    { name, email, password }
  );
  return data.data;
}

export async function logout(refreshToken: string) {
  await apiClient.post("/auth/logout", { refreshToken });
}

export async function getMe() {
  const { data } = await apiClient.get<ApiResponse<User>>("/users/me");
  return data.data;
}
