import { useEffect, useRef } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import TextField from "~/components/TextField";
import { Button, Wordmark } from "~/ds";
import { GOOGLE_ERRORS } from "~/features/admin/google.server";
import { getAdmin, signIn } from "~/features/admin/session.server";
import { ThemedSpray, ThemeToggle } from "~/theme";
import type { Route } from "./+types/login";
import "./login.css";

/* The one sign-in for everyone: creators, advertisers and the POD team all
   come through this door. Where each of them lands afterwards is still to be
   decided, so for now it authenticates against the admin session, the only
   one pod-api issues today, and signed-in users go to the admin area. */

const SIGNED_IN_HOME = "/admin/leads";

export function meta() {
  return [{ title: "Sign in | POD" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await getAdmin(request)) throw redirect(SIGNED_IN_HOME);
  /* A failed Google round trip comes back here as ?google=<reason>. */
  const error = new URL(request.url).searchParams.get("google");
  return { googleError: error ? (GOOGLE_ERRORS[error] ?? GOOGLE_ERRORS.failed) : undefined };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  const errors = {
    email: email ? undefined : "Enter your email address.",
    password: password ? undefined : "Enter your password.",
  };
  if (errors.email || errors.password) {
    return data({ email, errors, formError: undefined }, { status: 422 });
  }

  const result = await signIn(email, password);
  if (result instanceof Response) return result;
  return data({ email, errors, formError: result.message }, { status: result.status });
}

export default function Login({ actionData, loaderData }: Route.ComponentProps) {
  const submitting = useNavigation().state === "submitting";
  // A password attempt replaces whatever Google left behind.
  const alert = actionData ? actionData.formError : loaderData.googleError;
  const formRef = useRef<HTMLFormElement>(null);

  // After a failed attempt, put the cursor where the fix is needed.
  useEffect(() => {
    if (!actionData) return;
    const form = formRef.current;
    const invalid = form?.querySelector<HTMLInputElement>('[aria-invalid="true"]');
    (invalid ?? form?.querySelector<HTMLInputElement>('[name="password"]'))?.focus();
  }, [actionData]);

  return (
    <main className="pod-login">
      <div aria-hidden="true" className="pod-login__spray">
        <ThemedSpray palette="dusk" preset="edge" intensity={0.7} />
      </div>

      <div className="pod-login__bar">
        <Link to="/" className="pod-login__back">
          Back to site
        </Link>
        <ThemeToggle />
      </div>

      <div className="pod-login__column">
        <Link to="/" className="pod-login__mark" aria-label="POD home">
          <Wordmark size={0} style={{ fontSize: "var(--pod-login-mark)" }} />
        </Link>

        <section className="pod-login__card" aria-labelledby="login-heading">
          <header>
            <div className="pod-eyebrow">Sign in</div>
            <h1 id="login-heading" className="pod-login__heading">
              Welcome back.
            </h1>
            <p className="pod-login__intro">One account for creators, advertisers and the POD team.</p>
          </header>

          {alert && (
            <p className="pod-login__alert" role="alert">
              {alert}
            </p>
          )}

          <Form ref={formRef} method="post" className="pod-login__form" noValidate>
            <TextField
              label="Email"
              name="email"
              type="email"
              autoComplete="username"
              required
              defaultValue={actionData?.email}
              error={actionData?.errors.email}
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              error={actionData?.errors.password}
            />
            <Button type="submit" variant="accent" size="l" fullWidth disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </Form>

          {/* Hr with a word on it: the rule is drawn by the pseudo-elements so
              the label sits in a gap rather than on top of a line. */}
          <div className="pod-login__or" role="separator">
            <span>OR</span>
          </div>

          {/* A plain form: the browser has to leave for Google, which a
              client-side navigation can't do. */}
          <form action="/admin/google" className="pod-login__google">
            <button type="submit" className="google-button">
              <img src="/google-g.png" alt="" width={18} height={18} />
              Continue with Google
            </button>
          </form>
        </section>

        <p className="pod-login__aside">
          New to POD? <Link to="/#access">Apply to join</Link>
        </p>
      </div>
    </main>
  );
}
