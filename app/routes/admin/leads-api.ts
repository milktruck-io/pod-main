import { adminApi } from "~/features/admin/api.server";
import { getToken } from "~/features/admin/session.server";
import type { Route } from "./+types/leads-api";

// Passes the board's requests on to pod-api with the signed-in admin's token.
// pod-api decides whether they are allowed. Only these lead paths get through.
const LEAD_PATH = /^(?:\d+(?:\/(?:restore|revert))?)?$/;

async function forward(request: Request, path = ""): Promise<Response> {
  if (!LEAD_PATH.test(path)) return Response.json({ messages: ["Not found."] }, { status: 404 });

  const response = await adminApi(path ? `leads/${path}` : "leads", {
    method: request.method,
    token: await getToken(request),
    body: request.method === "GET" ? undefined : await request.text(),
  });
  return new Response(response.status === 204 ? null : await response.text(), {
    status: response.status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export const loader = ({ request, params }: Route.LoaderArgs) => forward(request, params["*"]);
export const action = ({ request, params }: Route.ActionArgs) => forward(request, params["*"]);
