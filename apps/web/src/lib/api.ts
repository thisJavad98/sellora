export type APIError = { error: { code: string; message: string } };

export async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body != null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`/backend${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}

export async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as APIError;
    if (body.error?.message) return body.error.message;
  } catch {
    /* the body was not the error envelope */
  }
  return fallback;
}
