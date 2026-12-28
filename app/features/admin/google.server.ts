import { createCookie, redirect } from "react-router";
import { adminApi } from "./api.server";
import { startSession } from "./session.server";

// Google sign-in. pod-api holds Google's secret and decides who is an admin;
// this only sends the browser to Google and hands pod-api what comes back.

const CALLBACK_PATH = "/admin/google/callback";

/** Why a sign-in failed, as shown on the sign-in page. The URL carries only the key. */
export const GOOGLE_ERRORS: Record<string, string> = {
  denied: "That Google account isn't a POD admin. Ask the team to add you, or use a different account.",
  off: "Google sign-in isn't set up yet.",
  busy: "Too many sign-in attempts. Try again in a few minutes.",
  failed: "Google sign-in didn't finish. Try again.",
};

const ERROR_BY_STATUS: Record<number, string> = { 401: "denied", 429: "busy" };

type Started = { state: string; code_verifier: string };

// Ties the sign-in to this browser until Google sends it back.
const startedCookie = createCookie("pod_google", {
  path: "/admin/google",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 600,
});

const fail = async (error: string) =>
  redirect(`/admin/login?google=${error}`, {
    headers: { "Set-Cookie": await startedCookie.serialize("", { maxAge: 0 }) },
  });

// Fly ends TLS before the request gets here, so production URLs look like http.
// Google only accepts addresses on its own list, so a forged Host gets nowhere.
function callbackUrl(request: Request): string {
  const url = new URL(request.url);
  const protocol = process.env.NODE_ENV === "production" ? "https:" : url.protocol;
  return `${protocol}//${url.host}${CALLBACK_PATH}`;
}

export async function startGoogle(request: Request): Promise<Response> {
  const response = await adminApi(`google_sign_in/new?${new URLSearchParams({ redirect_uri: callbackUrl(request) })}`);
  const body = (await response.json().catch(() => null)) as (Partial<Started> & { url?: string; messages?: string[] }) | null;
  if (response.status === 503 && body?.messages?.[0] === GOOGLE_ERRORS.off) return fail("off");
  if (!response.ok || !body?.url || !body.state || !body.code_verifier) {
    return fail(ERROR_BY_STATUS[response.status] ?? "failed");
  }

  const started: Started = { state: body.state, code_verifier: body.code_verifier };
  return redirect(body.url, { headers: { "Set-Cookie": await startedCookie.serialize(started) } });
}

export async function finishGoogle(request: Request): Promise<Response> {
  const started = (await startedCookie.parse(request.headers.get("Cookie"))) as Partial<Started> | null;
  const query = new URL(request.url).searchParams;
  const code = query.get("code");
  // A state this browser didn't start with could be someone else's sign-in.
  if (!code || !started?.state || !started.code_verifier || query.get("state") !== started.state) return fail("failed");

  const response = await adminApi("google_sign_in", {
    method: "POST",
    body: JSON.stringify({
      google: { code, code_verifier: started.code_verifier, redirect_uri: callbackUrl(request) },
    }),
  });
  const signedIn = await startSession(response);
  if (!(signedIn instanceof Response)) return fail(ERROR_BY_STATUS[signedIn.status] ?? "failed");

  signedIn.headers.append("Set-Cookie", await startedCookie.serialize("", { maxAge: 0 }));
  return signedIn;
}
