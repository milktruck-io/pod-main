import { useEffect, useRef } from "react";
import { data, Form, Link, useNavigation } from "react-router";
import TextField from "~/components/TextField";
import { Button, Wordmark } from "~/ds";
import { ThemedSpray, ThemeToggle } from "~/theme";
import type { Route } from "./+types/signup";
import "./signup.css";

const MIN_PASSWORD_LENGTH = 8;
// Rails' has_secure_password (bcrypt) rejects anything longer than 72 bytes.
const MAX_PASSWORD_BYTES = 72;

type FieldErrors = Partial<Record<"name" | "email" | "password" | "password_confirmation", string>>;

export function meta() {
  return [
    { title: "Create your creator account | POD" },
    { name: "description", content: "Sign up for POD as a creator." },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const text = (field: string) => String(form.get(field) ?? "");

  // Field names match the params pod-api permits for a creator.
  const name = text("name").trim();
  const email = text("email").trim();
  const password = text("password");
  const errors: FieldErrors = {};

  if (!name) errors.name = "Enter your name.";

  if (!email) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address, like name@example.com.";

  if (!password) errors.password = "Enter a password.";
  else if (password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  else if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES)
    errors.password = "That password is too long. Use a shorter one.";
  else if (password !== text("password_confirmation"))
    errors.password_confirmation = "Passwords don't match.";

  // Never send the passwords back to the page.
  const values = { name, email };

  if (Object.keys(errors).length > 0) {
    return data({ errors, values, formError: undefined }, { status: 422 });
  }

  // TODO: create the creator here once pod-api has a JSON signup endpoint.
  return data(
    {
      errors,
      values,
      formError: "Signup isn't available yet. Your account was not created.",
    },
    { status: 503 },
  );
}

export default function Signup({ actionData }: Route.ComponentProps) {
  const submitting = useNavigation().state === "submitting";
  const formRef = useRef<HTMLFormElement>(null);
  const errors = actionData?.errors;

  useEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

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
          <h1 className="signup-page__heading">Create your creator account</h1>
          <p className="signup-page__intro">Sign up to find campaigns for your audience.</p>
        </header>

        <Form ref={formRef} method="post" className="signup-page__form" noValidate>
          {actionData?.formError && (
            <p className="signup-page__alert" role="alert">
              {actionData.formError}
            </p>
          )}
          <TextField
            label="Name"
            name="name"
            autoComplete="name"
            required
            defaultValue={actionData?.values.name}
            error={errors?.name}
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={actionData?.values.email}
            error={errors?.email}
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
            error={errors?.password}
          />
          <TextField
            label="Confirm password"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            required
            error={errors?.password_confirmation}
          />
          <Button type="submit" variant="accent" fullWidth disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </Form>
      </div>
    </main>
  );
}
