# POD Design System (vendored)

Synced from the Claude Design project **POD Design System**
(`https://claude.ai/design/p/399bad8a-d895-445d-88ee-2dfc317006f6`).

**Do not hand-edit.** This directory is a vendored copy, kept byte-identical across
`pod-advertiser`, `pod-creator`, and `pod-main` so every POD surface renders the same.
Upstream components are authored as `.jsx` with inline style objects; they are ported
here to `.tsx` with explicit prop types. The style objects are unchanged — only types
were added. Changes belong upstream in Claude Design, then re-synced to all three repos.

## Usage

```tsx
import { Button, Card, Badge } from "~/ds";
```

Always import from the `~/ds` barrel, never from a component file — that is the rule the
design system's own adherence lint config enforces.

CSS tokens are loaded once per app via `app/app.css`, which imports `~/ds/styles.css`.

## Brand rules that the components do not enforce

- **Color:** warm black (`--ink-900`) and bone (`--bone-100`) carry ~90% of a screen.
  Sunset orange (`--sunset-500`) is the *single* accent — one conversion moment per view.
- **Type:** Instrument Serif display at large sizes, tight leading, negative tracking.
  Geist sans for UI/body. Geist Mono 11px uppercase +0.14em for eyebrows and metadata.
- **Shadows:** almost none. Cards are flat with a 1px border. `--shadow-m` on hover lift
  only; `--shadow-overlay` for dialogs and toasts only.
- **Gradients:** the spray-paint motif (`Spray`) is the *only* gradient. No linear UI
  gradients, no gradient buttons or text. One spray per section, bleeding off an edge,
  never centered behind text, intensity <= 0.7 behind body copy.
- **Voice:** quiet confidence, short declarative sentences, sentence case, no emoji,
  no exclamation marks. Status copy is plain: Active, Draft, Paused, In review.
- **Dark mode:** set `data-theme="dark"` on `<html>`; base ramps flip automatically.
