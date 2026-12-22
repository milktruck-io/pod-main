import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { Wordmark } from "~/ds";
import { ThemeToggle } from "~/theme";
import "./admin.css";

/** What admin pages receive from this layout through useOutletContext. */
export interface AdminOutletContext {
  /** Show the number of leads in the side menu. Null hides it. */
  setLeadCount: (count: number | null) => void;
}

// Only sections that exist go here, so no menu item leads nowhere.
// TODO: guard this area once POD has logins and an admin role. Until then
// anyone who can open the site can open /admin.
export default function AdminLayout() {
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
      </aside>
      <main className="admin__main">
        <Outlet context={context} />
      </main>
    </div>
  );
}
