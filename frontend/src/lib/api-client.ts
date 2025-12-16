const STORAGE_KEY = "auth";

const getToken = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string | null };
    return parsed.token ?? null;
  } catch {
    return null;
  }
};

const getBaseUrl = () => {
  const metaEnv = (globalThis as any)["import"]?.meta?.env;
  return metaEnv?.VITE_API_URL ?? "http://localhost:3000";
};

export async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const base = getBaseUrl();
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || res.statusText);
  if (!text) return null as T;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return JSON.parse(text) as T;
  }
  return text as unknown as T;
}
