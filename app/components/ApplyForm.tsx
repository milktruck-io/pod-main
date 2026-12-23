import { useState } from "react";
import { useFetcher } from "react-router";

import { Button, Card, Icon, Input, Select, Textarea } from "~/ds";
import type { ApplicationResult, CreatorApplication } from "~/lib/application";
import { EMPTY_APPLICATION, NICHES, PLATFORMS } from "~/lib/application";

/* The application card in the "Apply as a creator" section. Submitting it
   creates a creator in pod-api.

   The fields are controlled rather than posted as a plain form: the design
   system's Input/Select/Textarea take `value`/`onChange` but no `name`, and
   `app/ds/` is a vendored copy we don't hand-edit — so the draft is gathered in
   state and handed to the action by `fetcher.submit`. */

export function ApplyForm() {
  const fetcher = useFetcher<ApplicationResult>();
  const [draft, setDraft] = useState<CreatorApplication>(EMPTY_APPLICATION);
  /* A fetcher holds its last result until the next submit, so "Submit another"
     needs a way to step past a success that is still sitting in fetcher.data. */
  const [applyingAgain, setApplyingAgain] = useState(false);

  const result = fetcher.data;
  const sending = fetcher.state !== "idle";
  const errors = result && !result.ok ? result.errors : {};
  const notice = result && !result.ok ? result.message : undefined;

  const set = (field: keyof CreatorApplication) => (value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  if (result?.ok && !applyingAgain) {
    return (
      <Card padding={40} radius="var(--radius-l)">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            padding: "40px 0",
            alignItems: "flex-start",
          }}
        >
          <span
            style={{
              width: 48,
              height: 48,
              borderRadius: "var(--radius-organic)",
              background: "var(--spray-sunset), var(--sunset-300)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--ink-900)",
            }}
          >
            <Icon name="check" size={22} />
          </span>
          <h3 style={{ font: "400 36px/1.05 var(--font-display)", letterSpacing: "-0.02em" }}>
            Thanks, we have it.
          </h3>
          <p style={{ color: "var(--text-secondary)", maxWidth: "40ch" }}>
            Someone on our team will listen to your show and email{" "}
            <b style={{ color: "var(--text-primary)", fontWeight: 500 }}>{result.email}</b> within a week.
          </p>
          <Button
            variant="secondary"
            size="s"
            onClick={() => {
              setDraft(EMPTY_APPLICATION);
              setApplyingAgain(true);
            }}
          >
            Submit another
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card padding={40} radius="var(--radius-l)">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setApplyingAgain(false);
          fetcher.submit({ ...draft }, { method: "post" });
        }}
        style={{ display: "flex", flexDirection: "column", gap: 20 }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
            gap: "var(--space-4)",
          }}
        >
          <Input
            label="Full name"
            placeholder="Jordan Ellis"
            value={draft.name}
            onChange={(e) => set("name")(e.target.value)}
            error={errors.name}
          />
          <Input
            label="Email"
            type="email"
            placeholder="you@yourshow.com"
            value={draft.email}
            onChange={(e) => set("email")(e.target.value)}
            error={errors.email}
          />
          <Input
            label="Podcast or channel name"
            value={draft.channel_name}
            onChange={(e) => set("channel_name")(e.target.value)}
            error={errors.channel_name}
          />
          <Select
            label="Platform"
            options={PLATFORMS}
            value={draft.platform}
            onChange={(e) => set("platform")(e.target.value)}
            error={errors.platform}
          />
          <Input
            label="Monthly listeners / viewers"
            placeholder="e.g. 25,000"
            hint="Optional"
            value={draft.audience_size}
            onChange={(e) => set("audience_size")(e.target.value)}
            error={errors.audience_size}
          />
          <Select
            label="Content niche"
            options={NICHES}
            value={draft.genre}
            onChange={(e) => set("genre")(e.target.value)}
            error={errors.genre}
          />
        </div>

        <Textarea
          label="Tell us about your show"
          rows={4}
          value={draft.pitch}
          onChange={(e) => set("pitch")(e.target.value)}
          error={errors.pitch}
        />

        {notice && (
          <p
            role="alert"
            style={{
              font: "400 var(--fs-body-s)/1.5 var(--font-sans)",
              color: "var(--status-danger-fg)",
              background: "var(--status-danger-bg)",
              border: "1px solid var(--status-danger-fg)",
              borderRadius: "var(--radius-s)",
              padding: "10px 14px",
            }}
          >
            {notice}
          </p>
        )}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "var(--space-4)",
            marginTop: "var(--space-1)",
          }}
        >
          <span style={{ font: "400 13px/1.4 var(--font-sans)", color: "var(--text-tertiary)" }}>
            Someone on our team listens to every show that applies.
          </span>
          <Button type="submit" variant="accent" disabled={sending}>
            {sending ? "Sending" : "Send application"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
