import { useState } from "react";
import { Form, NavLink, Outlet } from "react-router";
import { Wordmark } from "~/ds";
import { requireAdmin } from "~/features/admin/session.server";
import { ThemeToggle } from "~/theme";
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

// Only sections that exist go here, so no menu item leads nowhere.
export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  const [leadCount, setLeadCount] = useState<number | null>(null);
  const context: AdminOutletContext = { setLeadCount };

  return (
    <div className="admin">
      <aside className="admin__aside">
        <div className="admin__brand">
          <Wordmark size={34} />
          <ThemeToggle />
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
        <Form method="post" action="/admin/logout" className="admin__account">
          <span className="admin__account-name">{loaderData.admin.name}</span>
          <button type="submit" className="admin__sign-out">
            Sign out
          </button>
        </Form>
      </aside>
      <main className="admin__main">
        <Outlet context={context} />
      </main>
    </div>
  );
}
