import { Icon, Spray, Wordmark } from "~/ds";
import { setTheme, useTheme } from "~/theme";

/* The footer sits on `--surface-inverse`, which stays warm black in both
   themes, so its spray is always the screen-blended, grainless treatment —
   `ThemedSpray` would put a multiply grain over it in light mode. */

export function SiteFooter() {
  const dark = useTheme() === "dark";

  return (
    <footer
      style={{
        position: "relative",
        overflow: "hidden",
        background: "var(--surface-inverse)",
        color: "var(--text-inverse)",
        padding: "var(--space-9) var(--gutter) 40px",
      }}
    >
      <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <Spray palette="ember" preset="horizon" blend="screen" intensity={0.5} grain={false} />
      </div>

      <div style={{ position: "relative", maxWidth: "var(--content-max)", margin: "0 auto" }}>
        <p
          style={{
            font: "400 var(--fs-display-l)/var(--lh-tight) var(--font-display)",
            letterSpacing: "-0.025em",
            margin: 0,
          }}
        >
          Now go make the next episode.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "var(--space-5)",
            marginTop: "var(--space-9)",
            paddingTop: "var(--space-5)",
            borderTop: "1px solid var(--border-inverse)",
          }}
        >
          <Wordmark size={36} />

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 28 }}>
            <div
              className="pod-eyebrow"
              style={{ display: "flex", flexWrap: "wrap", gap: 28, color: "var(--text-inverse)" }}
            >
              <span>© 2026 POD</span>
              <span>In partnership with milktruck.io &nbsp; Est. 2026</span>
            </div>

            <button
              type="button"
              className="pod-theme-toggle"
              aria-pressed={dark}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setTheme(dark ? "light" : "dark")}
            >
              <Icon name={dark ? "sun" : "moon"} size={16} />
              <span>{dark ? "Light mode" : "Dark mode"}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
