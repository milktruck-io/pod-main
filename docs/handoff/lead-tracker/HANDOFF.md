# Handoff: POD admin lead tracker

Build the **Leads** section of the POD Collective admin area in this repo (`miltruck/pod-frontend`), matching the approved design.

## Read first

| File | What it is |
|---|---|
| `design/leads-board.png` | The full screen, designed at 1440 px wide |
| `design/leads-add-panel.png` | The Add lead panel open. Ignore the white preview toolbar and buttons around it |
| `design/leads.dc.html` | Design source. Exact styles, copy and behavior. It is a **reference, not code to ship**: it uses a design-tool runtime (`<x-dc>`, `<sc-for>`, `{{ }}`) and will not run on its own |
| `design/brand-mockup.pdf` | POD brand mockup and brand board |

The design source is authoritative for sizes, spacing and colors. The pictures were taken with a fallback monospace font, so labels should be IBM Plex Mono even where they look different there.

## Before writing code

The person who wrote this handoff could not see the repo. Nothing below assumes a framework. Inspect the repo and tell the user what you found about:

1. Framework, router, styling approach and existing components. Use them. Do not add a UI library, a drag library or a second styling system without asking.
2. Whether an admin area, admin layout and side menu already exist. If so, add Leads to that menu. If not, build the shell from the design.
3. How login and roles work.
4. Where data lives, and whether the backend is in this repo or a separate one.

Work on a new branch, not `main`.

## Ask the user, do not guess

- **Admin menu items.** Only "Leads" was requested. Overview, Creators, Campaigns, Verification and Payouts are guesses in the mockup. Use the real sections, and do not ship menu items that lead nowhere.
- **Who counts as an admin**, if the repo has no role for it yet.
- **Where leads are stored**, if there is no database or API yet.
- **Whether public "Request access" sign-ups should create leads** in Signed up automatically. This was not requested. Leave it out unless they say yes.

## What to build

A page at the repo's equivalent of `/admin/leads`, opened from the admin side menu.

### Three columns

| Order | Stage key | Heading | Subtext | Ground |
|---|---|---|---|---|
| 1 | `outreach` | Outreach | People we want to reach. | Black |
| 2 | `signed_up` | Signed up | Signed up, not closed yet. | Obsidian |
| 3 | `closed` | Closed | Closed clients. Part of the team. | Bone |

Each heading shows a count of the cards currently visible in that column. The side menu shows the total number of leads. The design source uses the key `signed`; use `signed_up` in real data.

### Card

Top to bottom: type and date, name (opens the edit panel), contact person, next step, then owner on the left and the action on the right.

- Outreach action: "Mark signed up"
- Signed up action: "Mark closed"
- Closed shows the text "On the team" and has no action
- No owner: show "Unassigned"

### Behavior

- Drag a card to any column, forward or backward. Dropping it in its own column does nothing.
- A moved card goes to the top of its new column.
- Dragging does not work by keyboard or on most phones, so the card action and the stage picker in the panel must always work too.
- Every move, save and removal shows a message with Undo. Undo must also reverse the saved change, not only the screen.
- Search matches name, contact and owner, ignoring case. It combines with the All / Creators / Advertisers filter.
- Add lead opens a panel on the right. Defaults: Outreach, Creator. Clicking a card's name opens the same panel as "Edit lead", with a Remove lead button.
- Name is the only required field. Error: "Add the show or brand name to save this lead."
- Escape, Close and clicking outside the panel close it.

### Not in the prototype, needed for real use

- Loading state, failed-load state with a retry, and a clear message when a save fails. Put the card back if a move fails to save.
- Move focus into the panel when it opens, keep it there, and return it to the control that opened it.
- Keep the panel open and the typed text intact when a save fails.

## Data

```ts
type LeadStage = 'outreach' | 'signed_up' | 'closed';
type LeadType = 'creator' | 'advertiser';

interface Lead {
  id: string;
  name: string;               // show or brand, required
  type: LeadType;
  stage: LeadStage;
  contact: string | null;
  email: string | null;
  owner: string | null;       // use a user id instead if the repo has team accounts
  nextStep: string | null;
  notes: string | null;
  createdAt: string;          // ISO timestamp
  signedUpAt: string | null;
  closedAt: string | null;
}
```

Card dates come from these timestamps: "Added Dec 18", "Signed up Dec 17", "Closed Dec 13". Set a timestamp when a lead enters that stage. Clear the later ones when it moves back. The prototype's "Moved today" text is a stand-in, so do not copy it.

Operations: list, create, update, change stage, remove, and restore (for Undo).

## Security

Leads contain names, emails and private notes.

- Enforce admin access **on the server or in database rules** for every read and write. Hiding the menu item or guarding the route in the browser is not enough.
- Never put a database service key or other secret in frontend code.
- Validate input on the server.
- Keep the 12 sample leads out of production. They are invented. Use them only as local seed data or test fixtures.

## Look

| Token | Value | Use |
|---|---|---|
| Black | `#0B0A09` | Page, Outreach column, text on bone |
| Ember | `#FF5A1F` | Stage labels, card actions, message bar, orb |
| Obsidian | `#0F1C1F` | Signed up column, panel |
| Bone | `#F2EEE6` | Closed column, text on dark, main buttons |

Ember text on bone is too low in contrast. Use `#AD380B` there. On the obsidian cards use `#FF7A48`.

- **Archivo Black**: headings. Uppercase, tight tracking.
- **Archivo, weight 900, width 125%**: the POD wordmark only.
- **Inter**: everything people read.
- **IBM Plex Mono**: labels, dates, owners, counts in the menu.

Cards are square-cornered with a 1 px border. Buttons, search and filters are pills. The header carries one ember orb and one obsidian orb with light grain, and text stays off the bright center of the ember orb.

On narrow screens the side menu stacks above the board and the columns stack in stage order.

## Done when

- [ ] Leads opens from the real admin side menu and is marked as the current page
- [ ] A non-admin cannot read or change leads, including by calling the API directly
- [ ] Add, edit, move, remove and Undo all survive a page reload
- [ ] Leads can be moved without dragging, using only the keyboard
- [ ] Search and type filter work together, and counts follow them
- [ ] Loading, empty, failed-load and failed-save states exist
- [ ] Usable at 390 px and 1440 px wide with no sideways page scroll
- [ ] No sample leads and no dead menu items in production
- [ ] The repo's own type check, lint, tests and build pass
