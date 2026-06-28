// Tiny typed fetch wrapper. Paths are prefixed with VITE_API_BASE_URL, which is
// empty in dev (Vite proxies `/api`) and the API origin in production.

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Is the backend running?');
  }

  if (!res.ok) {
    if (res.status === 429) {
      throw new ApiError(429, 'Rate limit reached — please wait a moment and try again.');
    }
    let detail = `Request failed (${res.status}).`;
    try {
      const body = (await res.json()) as { detail?: unknown };
      if (typeof body.detail === 'string') detail = body.detail;
    } catch {
      /* non-JSON error body — keep the default message */
    }
    throw new ApiError(res.status, detail);
  }

  return (await res.json()) as T;
}

export interface PlaygroundResponse {
  reply: string;
  provider: string;
  model: string;
}

export const api = {
  playground(prompt: string): Promise<PlaygroundResponse> {
    return request<PlaygroundResponse>('/api/playground', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  },
};
