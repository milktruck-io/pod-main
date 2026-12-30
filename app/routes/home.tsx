import type { ReactNode } from "react";
import { data, Link } from "react-router";

import { ApplyForm } from "~/components/ApplyForm";
import { SiteFooter } from "~/components/SiteFooter";
import { Button, Icon, Spray, Wordmark } from "~/ds";
import { submitApplication } from "~/lib/api.server";
import type { CreatorApplication } from "~/lib/application";
import { ThemedSpray } from "~/theme";

import type { Route } from "./+types/home";

export function meta() {
  return [
    { title: "POD | Sponsorships for independent shows" },
    {
      name: "description",
      content:
        "POD groups independent podcasters and YouTubers so brands can sponsor a lot of small, loyal audiences in one campaign.",
    },
  ];
}

/** The apply form posts here; a completed application becomes a creator in pod-api. */
export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const field = (name: keyof CreatorApplication) =>
    String(form.get(name) ?? "").trim();

  return submitApplication({
    name: field("name"),
    email: field("email"),
    channel_name: field("channel_name"),
    platform: field("platform"),
    audience_size: field("audience_size"),
    genre: field("genre"),
    pitch: field("pitch"),
  });
}

/* The hero headline rotates: each page load shows the next one in this list.
   The position lives in a cookie and is chosen in the loader, so the server and
   the browser render the same headline and nothing flickers on hydration. */
const HEADLINES: ReactNode[] = [
  <>
    A network for the creators <em>everyone else</em> overlooked.
  </>,
  <>Sponsors for the shows people actually finish.</>,
  <>Good shows don't have to be big ones.</>,
];

const HEADLINE_COOKIE = "pod-headline";

export async function loader({ request }: Route.LoaderArgs) {
  const cookie = request.headers.get("Cookie") ?? "";
  const match = cookie.match(
    new RegExp(`(?:^|;\\s*)${HEADLINE_COOKIE}=(\\d+)`),
  );
  const previous = match ? Number(match[1]) : -1;
  const headline = (previous + 1) % HEADLINES.length;

  return data(
    { headline },
    {
      headers: {
        "Set-Cookie": `${HEADLINE_COOKIE}=${headline}; Path=/; Max-Age=31536000; SameSite=Lax`,
      },
    },
  );
}

/* Only a fresh page load should move to the next headline — not the loader
   re-running after the apply form submits. */
export function shouldRevalidate() {
  return false;
}

/* Hash links scroll natively (see `scroll-behavior` in app.css); the hero's
   buttons are buttons, so they move the page themselves. */
const scrollToSection = (id: string) => () =>
  document.getElementById(id)?.scrollIntoView({ block: "start" });

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <>
      {/* The way in for every account. Fixed, so it is there from any section. */}
      <Link to="/login" className="pod-account-link" aria-label="Sign in" title="Sign in">
        <Icon name="user" size={18} />
      </Link>

      <main>
        {/* Hero ------------------------------------------------------------ */}
        <section
          id="top"
          className="pod-section"
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "var(--space-9) var(--gutter) var(--space-10)",
          }}
        >
          <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
            <ThemedSpray palette="dusk" preset="hero" intensity={0.8} />
          </div>

          <div
            className="pod-hero"
            style={{
              position: "relative",
              maxWidth: "var(--content-max)",
              margin: "0 auto",
            }}
          >
            <h1
              className="pod-hero-head"
              style={{
                font: "400 var(--fs-display-xl)/0.92 var(--font-display)",
                letterSpacing: "-0.03em",
                margin: 0,
                maxWidth: "11ch",
              }}
            >
              {HEADLINES[loaderData.headline] ?? HEADLINES[0]}
            </h1>

            <div className="pod-hero-copy">
              <p
                style={{
                  font: "400 var(--fs-body-l)/1.55 var(--font-sans)",
                  color: "var(--text-secondary)",
                  maxWidth: "44ch",
                  margin: "36px 0 0",
                }}
              >
                POD groups independent podcasters and YouTubers together, so a
                brand can book one campaign across a lot of small, loyal
                audiences. You get steady sponsorships without chasing them.
              </p>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  marginTop: 40,
                }}
              >
                <Button size="l" onClick={scrollToSection("access")}>
                  Apply to join
                </Button>
                <Button
                  size="l"
                  variant="ghost"
                  onClick={scrollToSection("philosophy")}
                >
                  How we work
                </Button>
              </div>
            </div>

            {/* Size comes from a CSS variable so the media query in app.css can
                shrink it; Wordmark's inline font shorthand would outrank a class. */}
            <div className="pod-hero-mark">
              <Wordmark
                size={0}
                color="var(--text-primary)"
                style={{ fontSize: "var(--pod-hero-mark)", lineHeight: 0.8 }}
              />
            </div>
          </div>
        </section>

        {/* Apply ----------------------------------------------------------- */}
        <section
          id="access"
          className="pod-section"
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "var(--section-y) var(--gutter)",
            background: "var(--surface-sunken)",
          }}
        >
          <div
            style={{
              position: "relative",
              maxWidth: "var(--content-max)",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
              gap: 72,
              alignItems: "start",
            }}
          >
            <div>
              <div className="pod-eyebrow">Apply</div>
              <h2
                style={{
                  font: "400 var(--fs-display-l)/var(--lh-tight) var(--font-display)",
                  letterSpacing: "-0.025em",
                  marginTop: "var(--space-5)",
                }}
              >
                We're choosing the first group of shows now.
              </h2>
              <p
                style={{
                  font: "400 var(--fs-body-l)/1.55 var(--font-sans)",
                  color: "var(--text-secondary)",
                  maxWidth: "36ch",
                  margin: "28px 0 0",
                }}
              >
                You don't need a big audience. We care more about whether people
                listen to the end and come back next week. Tell us a bit about
                your show and we'll get back to you within a week.
              </p>
            </div>

            <ApplyForm />
          </div>
        </section>

        {/* For creators ----------------------------------------------------- */}
        <section
          id="creators"
          className="pod-section"
          style={{
            padding: "var(--section-y) var(--gutter)",
            borderTop: "1px solid var(--border-default)",
          }}
        >
          <div
            style={{
              maxWidth: "var(--content-max)",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
              gap: "var(--space-8)",
              alignItems: "end",
            }}
          >
            <div>
              <div className="pod-eyebrow">For creators</div>
              <h2
                style={{
                  font: "400 var(--fs-display-l)/var(--lh-tight) var(--font-display)",
                  letterSpacing: "-0.025em",
                  marginTop: "var(--space-5)",
                }}
              >
                On your own, you're too small for most sponsors.
              </h2>
            </div>
            <p
              style={{
                font: "400 var(--fs-body-l)/1.55 var(--font-sans)",
                color: "var(--text-secondary)",
                maxWidth: "40ch",
                margin: 0,
              }}
            >
              That says nothing about the show. Agencies are set up to buy big,
              and a 20,000-listener podcast isn't worth the paperwork to them.
              Put it alongside a hundred shows like it and it is. That's the
              whole idea.
            </p>
          </div>
        </section>

        {/* For advertisers -------------------------------------------------- */}
        <section
          id="advertisers"
          className="pod-section"
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "var(--section-y) var(--gutter)",
            background: "var(--surface-inverse)",
            color: "var(--text-inverse)",
          }}
        >
          {/* Warm black in both themes, so the spray keeps its dark-surface
              treatment rather than following the page theme. */}
          <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
            <Spray
              palette="ember"
              preset="corner"
              blend="screen"
              intensity={0.75}
              grain={false}
            />
          </div>

          <div
            style={{
              position: "relative",
              maxWidth: "var(--content-max)",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
              gap: "var(--space-8)",
              alignItems: "end",
            }}
          >
            <div>
              <div
                className="pod-eyebrow"
                style={{ color: "var(--text-inverse-secondary)" }}
              >
                For advertisers
              </div>
              <h2
                style={{
                  font: "400 var(--fs-display-l)/var(--lh-tight) var(--font-display)",
                  letterSpacing: "-0.025em",
                  marginTop: "var(--space-5)",
                }}
              >
                Book a hundred shows the way you'd book one.
              </h2>
            </div>
            <p
              style={{
                font: "400 var(--fs-body-l)/1.55 var(--font-sans)",
                color: "var(--text-inverse-secondary)",
                maxWidth: "40ch",
                margin: 0,
              }}
            >
              Write the brief once: what to say, what to avoid, where the link
              goes. We match it to shows whose listeners fit, then check each
              episode that runs to make sure the read went out the way you
              asked.
            </p>
          </div>
        </section>

        {/* Philosophy ------------------------------------------------------- */}
        <section
          id="philosophy"
          className="pod-section"
          style={{ padding: "var(--section-y) var(--gutter)" }}
        >
          <div style={{ maxWidth: "var(--content-max)", margin: "0 auto" }}>
            <div className="pod-eyebrow">How we work</div>
            <h2
              style={{
                font: "400 var(--fs-display-l)/var(--lh-tight) var(--font-display)",
                letterSpacing: "-0.025em",
                marginTop: "var(--space-5)",
                maxWidth: "14ch",
              }}
            >
              A few things we hold ourselves to.
            </h2>

            <div className="pod-pillars" style={{ marginTop: 80 }}>
              {PILLARS.map((pillar) => (
                <div key={pillar.title}>
                  <h3
                    style={{
                      font: "400 28px/1.1 var(--font-display)",
                      letterSpacing: "-0.015em",
                    }}
                  >
                    {pillar.title}
                  </h3>
                  <p
                    style={{
                      font: "400 15px/1.6 var(--font-sans)",
                      color: "var(--text-secondary)",
                      margin: 0,
                    }}
                  >
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

const PILLARS = [
  {
    title: "We build what people ask for.",
    body: "Most of POD started as a complaint from a creator or a brand. If nobody has asked for something, it waits.",
  },
  {
    title: "Both sides see the same numbers.",
    body: "Creators see what a campaign pays before they sign up for it. Advertisers see what actually ran. Nobody has to take our word for it.",
  },
  {
    title: "Fewer campaigns, done properly.",
    body: "We'd rather run ten campaigns well than a hundred badly. We grow when the shows in the network do.",
  },
];
