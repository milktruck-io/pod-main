// Calls to pod-api's admin endpoints, made from pod-main's server so the admin's
// token never reaches the browser's scripts.

const TIMEOUT_MS = 10_000;

/** Where pod-api runs. Set POD_API_URL on the server in production. */
function apiUrl(): string {
  const url = process.env.POD_API_URL;
  if (url) return url.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") throw new Error("POD_API_URL is not set.");
  return "http://localhost:3000";
}

type AdminRequest = { method?: string; token?: string | null; body?: string };

/**
 * Call pod-api, returning whatever it answers. If it can't be reached this
 * returns a 503 in pod-api's own error format, so callers handle one shape.
 */
export async function adminApi(path: string, { method = "GET", token, body }: AdminRequest = {}): Promise<Response> {
  try {
    return await fetch(`${apiUrl()}/api/v1/admin/${path}`, {
      method,
      body,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error("Can't reach pod-api:", error);
    return Response.json(
      { error: "unavailable", messages: ["Can't reach the POD API right now. Try again in a moment."] },
      { status: 503 },
    );
  }
}
