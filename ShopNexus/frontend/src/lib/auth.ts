import { Role } from "@/types";

const ACCESS_TOKEN_KEY = "shopnexus_access_token";
const REFRESH_TOKEN_KEY = "shopnexus_refresh_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  setAuthCookies(accessToken, decodeRole(accessToken));
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  clearAuthCookies();
}

export function decodeRole(token: string): Role | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1])) as { role?: Role };
    return payload.role ?? null;
  } catch {
    return null;
  }
}

export function setAuthCookies(accessToken: string, role: Role | null): void {
  document.cookie = `shopnexus_token=${accessToken}; path=/; max-age=900; SameSite=Lax`;
  if (role) {
    document.cookie = `shopnexus_role=${role}; path=/; max-age=604800; SameSite=Lax`;
  }
}

export function clearAuthCookies(): void {
  document.cookie = "shopnexus_token=; path=/; max-age=0";
  document.cookie = "shopnexus_role=; path=/; max-age=0";
}
