const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

type FetchOptions = RequestInit & {
  next?: { revalidate?: number };
};

/** Server-side fetch for public API routes (no auth). */
export async function apiFetch<T>(
  path: string,
  options?: FetchOptions
): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!res.ok) return null;

    const json = await res.json();
    return json.data as T;
  } catch {
    return null;
  }
}
