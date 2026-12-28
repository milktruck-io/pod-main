import { createCookie, data, redirect } from "react-router";
import { adminApi } from "./api.server";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
}

// Holds pod-api's token. It needs no signature: pod-api checks the token on
// every request, so a made-up one is simply refused. Scripts can't read it.
const tokenCookie = createCookie("pod_admin", {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
});

export async function getToken(request: Request): Promise<string | null> {
  const value: unknown = await tokenCookie.parse(request.headers.get("Cookie"));
  return typeof value === "string" && value ? value : null;
}

const clearedCookie = () => tokenCookie.serialize("", { maxAge: 0 });

/** The signed-in admin, or null. Throws a 503 page if pod-api is down. */
export async function getAdmin(request: Request): Promise<AdminUser | null> {
  const token = await getToken(request);
  if (!token) return null;
  const response = await adminApi("session", { token });
  if (response.status === 401) return null;
  if (!response.ok) {
    throw data(null, { status: 503, statusText: "Can't reach the POD API right now. Try again in a moment." });
  }
  return ((await response.json()) as { admin: AdminUser }).admin;
}

/** For loaders of admin pages: the signed-in admin, or off to the sign-in page. */
export async function requireAdmin(request: Request): Promise<AdminUser> {
  const admin = await getAdmin(request);
  if (!admin) throw redirect("/admin/login", { headers: { "Set-Cookie": await clearedCookie() } });
  return admin;
}

type SignInFailure = { status: number; message: string };

/** Sign in. Resolves to a redirect to the admin area, or the message to show. */
export async function signIn(email: string, password: string): Promise<Response | SignInFailure> {
  return startSession(
    await adminApi("session", { method: "POST", body: JSON.stringify({ session: { email, password } }) }),
  );
}

/** Turns pod-api's answer to a sign-in into a redirect that carries the token cookie. */
export async function startSession(response: Response): Promise<Response | SignInFailure> {
  const body = (await response.json().catch(() => null)) as {
    token?: string;
    expires_at?: string;
    messages?: string[];
  } | null;

  if (!response.ok || !body?.token || !body.expires_at) {
    const status = response.ok ? 502 : response.status;
    return { status, message: body?.messages?.[0] ?? "Couldn't sign you in. Try again." };
  }
  const cookie = await tokenCookie.serialize(body.token, { expires: new Date(body.expires_at) });
  return redirect("/admin/leads", { headers: { "Set-Cookie": cookie } });
}

export type ProfileChanges = {
  name?: string;
  email?: string;
  password?: string;
  /** Needed to change the email or password. */
  current_password?: string;
};

export type ProfileResult = { ok: boolean; message: string };

/** Save the signed-in admin's own details. */
export async function saveProfile(request: Request, changes: ProfileChanges) {
  const response = await adminApi("profile", {
    method: "PATCH",
    token: await getToken(request),
    body: JSON.stringify({ profile: changes }),
  });
  if (response.status === 401) {
    throw redirect("/admin/login", { headers: { "Set-Cookie": await clearedCookie() } });
  }
  const body = (await response.json().catch(() => null)) as {
    token?: string;
    expires_at?: string;
    messages?: string[];
  } | null;
  if (!response.ok) {
    const message = body?.messages?.join(". ") || "Couldn't save your changes. Try again.";
    return data<ProfileResult>({ ok: false, message }, { status: response.status });
  }

  // pod-api ends every session when the password changes and starts a new one for this device.
  const headers =
    body?.token && body.expires_at
      ? { "Set-Cookie": await tokenCookie.serialize(body.token, { expires: new Date(body.expires_at) }) }
      : undefined;
  return data<ProfileResult>({ ok: true, message: "" }, { headers });
}

export async function signOut(request: Request): Promise<Response> {
  const token = await getToken(request);
  if (token) await adminApi("session", { method: "DELETE", token });
  return redirect("/admin/login", { headers: { "Set-Cookie": await clearedCookie() } });
}
