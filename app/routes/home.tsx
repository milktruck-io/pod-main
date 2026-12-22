import { Wordmark } from "~/ds";
import { ThemeToggle, ThemedSpray } from "~/theme";

/* pod-main carries the POD design system but no product surfaces yet — the
   Campaign Marketplace build phase covers the advertiser and creator platforms
   only. This placeholder exists so the tokens and fonts are wired and visibly
   working when the marketing site lands here. */

export function meta() {
  return [
    { title: "POD" },
    { name: "description", content: "POD — a sponsorship network for independent long-form creators." },
  ];
}

export default function Home() {
  return (
    <main style={{ position: "relative", minHeight: "100vh", overflow: "hidden", display: "flex", alignItems: "center" }}>
      <ThemedSpray palette="dusk" preset="hero" intensity={0.6} />

      <div className="pod-shell" style={{ position: "relative", paddingBlock: "var(--space-9)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <span style={{ display: "inline-flex", alignItems: "baseline", gap: 10 }}>
            <Wordmark size={34} />
            <span className="pod-eyebrow">Vol. 001 · Invite only</span>
          </span>
          <ThemeToggle />
        </div>

        <h1
          style={{
            font: "400 var(--fs-display-l)/0.95 var(--font-display)",
            letterSpacing: "var(--tracking-display)",
            margin: "28px 0 0",
            maxWidth: "18ch",
          }}
        >
          Sponsorship that <em>stops being a lottery.</em>
        </h1>

        <p
          style={{
            font: "400 var(--fs-body-l)/1.6 var(--font-sans)",
            color: "var(--text-secondary)",
            maxWidth: "46ch",
            marginTop: "var(--space-5)",
          }}
        >
          One buy. Verified everywhere. We pool independent long-form creators into a single premium network.
        </p>

        <p className="pod-eyebrow" style={{ marginTop: "var(--space-8)" }}>
          Design system wired · product surfaces next
        </p>
      </div>
    </main>
  );
}
