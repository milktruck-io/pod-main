import { useRef, useState } from "react";
import { Form, NavLink, Outlet } from "react-router";
import { Wordmark } from "~/ds";
import ProfilePanel from "~/features/admin/ProfilePanel";
import { requireAdmin } from "~/features/admin/session.server";
import type { Route } from "./+types/layout";
import "./admin.css";

/** What admin pages receive from this layout through useOutletContext. */
export interface AdminOutletContext {
  /** Show the number of leads in the side menu. Null hides it. */
  setLeadCount: (count: number | null) => void;
}

// Sends anyone who isn't signed in to /admin/login. This only guards the pages:
// pod-api checks the admin's token itself on every request for data.
export async function loader({ request }: Route.LoaderArgs) {
  return { admin: await requireAdmin(request) };
}

/** "Dana Ortiz" becomes "DO". */
const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => [...word][0] ?? "").join("");
};

// Only sections that exist go here, so no menu item leads nowhere.
export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  const [leadCount, setLeadCount] = useState<number | null>(null);
  const [profile, setProfile] = useState<"closed" | "open" | "closing">("closed");
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const { admin } = loaderData;
  const context: AdminOutletContext = { setLeadCount };

  return (
    <div className="admin">
      <aside className="admin__aside">
        <div className="admin__brand">
          <Wordmark size={34} />
        </div>
        <nav className="admin__nav" aria-labelledby="admin-nav-label">
          <div id="admin-nav-label" className="admin__nav-label pod-eyebrow">
            Admin
          </div>
          <div className="admin__nav-list">
            <NavLink to="/admin/leads" className="admin__nav-link">
              <span>Leads</span>
              {leadCount !== null && (
                <span className="admin__nav-count" aria-label={`${leadCount} leads`}>
                  {leadCount}
                </span>
              )}
            </NavLink>
          </div>
        </nav>
        <div className="admin__account">
          <button
            ref={profileButtonRef}
            type="button"
            className="admin__profile"
            aria-haspopup="dialog"
            onClick={() => setProfile("open")}
          >
            <span className="admin__avatar" aria-hidden="true">
              {initials(admin.name)}
            </span>
            <span className="admin__profile-text">
              <span className="admin__profile-name">{admin.name}</span>
              <span className="admin__profile-hint">Profile and settings</span>
            </span>
          </button>
          <Form method="post" action="/admin/logout">
            <button type="submit" className="admin__sign-out">
              Sign out
            </button>
          </Form>
        </div>
      </aside>
      <main className="admin__main">
        <Outlet context={context} />
      </main>
      {profile !== "closed" && (
        <ProfilePanel
          admin={admin}
          closing={profile === "closing"}
          onClose={() => setProfile("closing")}
          onClosed={() => {
            setProfile("closed");
            profileButtonRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}
