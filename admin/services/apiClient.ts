export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
    credentials: "include",
  });

  const json = await res.json().catch(() => ({
    success: false,
    error: "Invalid server response",
  }));

  if (!res.ok || !json.success) {
    throw new ApiError(
      json.error || `Request failed (${res.status})`,
      res.status,
      json.details
    );
  }

  return json.data as T;
}
