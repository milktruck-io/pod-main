import { useEffect, useRef } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import TextField from "~/components/TextField";
import { Button, Wordmark } from "~/ds";
import { GOOGLE_ERRORS } from "~/features/admin/google.server";
import { getAdmin, signIn } from "~/features/admin/session.server";
import { ThemedSpray, ThemeToggle } from "~/theme";
import type { Route } from "./+types/login";
import "../signup.css";

export function meta() {
  return [{ title: "Sign in | POD Admin" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await getAdmin(request)) throw redirect("/admin/leads");
  const error = new URL(request.url).searchParams.get("google");
  return { googleError: error ? (GOOGLE_ERRORS[error] ?? GOOGLE_ERRORS.failed) : undefined };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const errors: { email?: string; password?: string } = {};
  if (!email) errors.email = "Enter your email address.";
  if (!password) errors.password = "Enter your password.";
  if (errors.email || errors.password) {
    return data({ email, errors, formError: undefined }, { status: 422 });
  }

  const result = await signIn(email, password);
  if (result instanceof Response) return result;
  return data({ email, errors, formError: result.message }, { status: result.status });
}

export default function AdminLogin({ actionData, loaderData }: Route.ComponentProps) {
  const submitting = useNavigation().state === "submitting";
  const alert = actionData ? actionData.formError : loaderData.googleError;
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form || !actionData) return;
    const invalid = form.querySelector<HTMLInputElement>('[aria-invalid="true"]');
    (invalid ?? form.querySelector<HTMLInputElement>('[name="password"]'))?.focus();
  }, [actionData]);

  return (
    <main className="signup-page">
      <ThemedSpray palette="dusk" preset="edge" intensity={0.6} />
      <div className="signup-page__bar">
        <Link to="/">
          <Wordmark size={34} />
        </Link>
        <ThemeToggle />
      </div>
      <div className="signup-page__panel">
        <header>
          <h1 className="signup-page__heading">Admin sign in</h1>
          <p className="signup-page__intro">For the POD team.</p>
        </header>

        {alert && (
          <p className="signup-page__alert" role="alert">
            {alert}
          </p>
        )}

        {/* A plain form: the browser has to leave for Google, which a client-side navigation can't do. */}
        <form action="/admin/google">
          <button type="submit" className="google-button">
            <img src="/google-g.png" alt="" width={20} height={20} />
            Continue with Google
          </button>
        </form>

        <p className="signup-page__or">or use your password</p>

        <Form ref={formRef} method="post" className="signup-page__form" noValidate>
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
          <Button type="submit" variant="secondary" fullWidth disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </Form>
      </div>
    </main>
  );
}
