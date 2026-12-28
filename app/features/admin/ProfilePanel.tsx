import { useEffect, useRef, useState, type FormEvent } from "react";
import { useFetcher } from "react-router";
import Segmented from "~/components/Segmented";
import SidePanel from "~/components/SidePanel";
import TextField from "~/components/TextField";
import { Button } from "~/ds";
import { setTheme, useTheme, type Theme } from "~/theme";
import type { AdminUser, ProfileResult } from "./session.server";
import "./profile.css";

/** pod-api's shortest allowed password. */
const MIN_PASSWORD = 12;

const THEMES: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

type ProfilePanelProps = {
  admin: AdminUser;
  closing: boolean;
  onClose: () => void;
  onClosed: () => void;
};

/** The signed-in admin's own details and settings. */
export default function ProfilePanel({ admin, ...panel }: ProfilePanelProps) {
  const theme = useTheme();

  return (
    <SidePanel title="Your profile" {...panel}>
      <div className="profile">
        <DetailsForm admin={admin} />
        <PasswordForm />
        <section className="profile__section">
          <h3>Appearance</h3>
          <Segmented label="Appearance" options={THEMES} value={theme} onChange={setTheme} />
        </section>
      </div>
    </SidePanel>
  );
}

function DetailsForm({ admin }: { admin: AdminUser }) {
  const fetcher = useFetcher<ProfileResult>();
  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const newEmail = email.trim().toLowerCase() !== admin.email;
  const unchanged = name.trim() === admin.name && !newEmail;
  const missing = !name.trim() || !email.trim();

  return (
    <fetcher.Form method="post" action="/admin/profile" className="profile__section" noValidate>
      <h3>Details</h3>
      <TextField
        label="Name"
        name="name"
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      {newEmail && (
        <TextField
          label="Current password"
          name="current_password"
          type="password"
          autoComplete="current-password"
          hint="You sign in with this email, including with Google. Changing it needs your password."
        />
      )}
      <Outcome result={fetcher.state === "idle" ? fetcher.data : undefined} saved="Details saved." />
      <Button type="submit" variant="accent" disabled={unchanged || missing || fetcher.state !== "idle"}>
        {fetcher.state === "idle" ? "Save details" : "Saving…"}
      </Button>
    </fetcher.Form>
  );
}

function PasswordForm() {
  const fetcher = useFetcher<ProfileResult>();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (fetcher.data?.ok) formRef.current?.reset();
  }, [fetcher.data]);

  const check = (event: FormEvent<HTMLFormElement>) => {
    const form = new FormData(event.currentTarget);
    const tooShort = String(form.get("password")).length < MIN_PASSWORD;
    setError(tooShort ? `Use ${MIN_PASSWORD} characters or more.` : "");
    if (tooShort) event.preventDefault();
  };

  return (
    <fetcher.Form
      ref={formRef}
      method="post"
      action="/admin/profile"
      className="profile__section"
      noValidate
      onSubmit={check}
    >
      <h3>Password</h3>
      <TextField
        label="Current password"
        name="current_password"
        type="password"
        autoComplete="current-password"
      />
      <TextField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint={`${MIN_PASSWORD} characters or more. This signs out your other devices and disconnects Claude.`}
        error={error || undefined}
      />
      <Outcome
        result={fetcher.state === "idle" && !error ? fetcher.data : undefined}
        saved="Password changed. Your other devices are signed out and Claude is disconnected."
      />
      <Button type="submit" variant="secondary" disabled={fetcher.state !== "idle"}>
        {fetcher.state === "idle" ? "Change password" : "Saving…"}
      </Button>
    </fetcher.Form>
  );
}

function Outcome({ result, saved }: { result: ProfileResult | undefined; saved: string }) {
  return (
    <p role="status" className={result && !result.ok ? "profile__outcome profile__outcome--error" : "profile__outcome"}>
      {result && (result.ok ? saved : result.message)}
    </p>
  );
}
