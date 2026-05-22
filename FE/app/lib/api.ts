export const API_BASE = "/api";

export type ApiResponse<T> = {
  statusCode: number;
  message: string;
  data: T;
};

export class ApiError extends Error {
  constructor(public status: number, public payload: any) {
    super(typeof payload?.message === "string" ? payload.message : "API error");
  }
}

let refreshPromise: Promise<boolean> | null = null;

function tryRefreshToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = fetch(`${API_BASE}/auth/refresh-token`, {
    method: "POST",
    credentials: "include",
  })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  options: { raw?: boolean; _retry?: boolean } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  const isFormData = init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  const text = await res.text();
  const json = text ? JSON.parse(text) : null;

  if (!res.ok) {
    if (res.status === 401 && !options._retry) {
      const refreshed = await tryRefreshToken();
      if (refreshed) {
        return request<T>(path, init, { ...options, _retry: true });
      }
    }
    throw new ApiError(res.status, json);
  }
  if (options.raw) return json as T;
  return (json as ApiResponse<T>).data;
}

export const api = {
  get: <T = any>(path: string) => request<T>(path),
  post: <T = any>(path: string, body?: any) =>
    request<T>(path, {
      method: "POST",
      body: body instanceof FormData ? body : body != null ? JSON.stringify(body) : undefined,
    }),
  put: <T = any>(path: string, body?: any) =>
    request<T>(path, {
      method: "PUT",
      body: body instanceof FormData ? body : body != null ? JSON.stringify(body) : undefined,
    }),
  delete: <T = any>(path: string) => request<T>(path, { method: "DELETE" }),
};

export type UserRef = {
  id: number;
  fullName: string | null;
  email: string;
  avatar: string | null;
};

export type ImageDto = {
  id: number;
  url: string;
  imageName: string;
  title?: string | null;
  userId: number;
  description?: string | null;
  Users?: UserRef;
  createdAt?: string;
};

export type CommentDto = {
  id: number;
  userId: number;
  imageId: number;
  content: string;
  createdAt?: string;
  Users?: UserRef;
};

export type Me = {
  id: number;
  email: string;
  fullName: string | null;
  avatar: string | null;
  age: number | null;
  gender: string | null;
  address: string | null;
};
