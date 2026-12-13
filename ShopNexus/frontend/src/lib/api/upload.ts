import { getAccessToken } from "@/lib/auth";
import { ApiResponse, UploadResult } from "@/types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export async function uploadImage(file: File): Promise<UploadResult> {
  const formData = new FormData();
  formData.append("image", file);

  const token = getAccessToken();
  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = (await response.json()) as ApiResponse<UploadResult> & {
    message?: string;
  };

  if (!response.ok || !data.success) {
    throw new Error(data.message ?? "Upload failed");
  }

  return data.data;
}
