// Lead storage for the admin Leads board: pod-api, reached through pod-main's
// server at /admin/api/leads, which adds the signed-in admin's token.
import type { Lead, LeadInput, LeadStage } from "./types";

const BASE = "/admin/api/leads";

export const NAME_REQUIRED = "Add the show or brand name to save this lead.";

/** A failed request. Its message is written for the person using the board. */
export class LeadError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** A lead as pod-api sends it. */
interface ApiLead {
  id: number;
  name: string;
  lead_type: Lead["type"];
  niche: string | null;
  stage: LeadStage;
  contact: string | null;
  email: string | null;
  owner_name: string | null;
  next_step: string | null;
  notes: string | null;
  created_at: string;
  signed_up_at: string | null;
  closed_at: string | null;
  stage_changed_at: string;
}

type Changes = Partial<Omit<Lead, "id" | "createdAt">>;

const API_NAMES = {
  name: "name",
  type: "lead_type",
  niche: "niche",
  stage: "stage",
  contact: "contact",
  email: "email",
  owner: "owner_name",
  nextStep: "next_step",
  notes: "notes",
  signedUpAt: "signed_up_at",
  closedAt: "closed_at",
  stageChangedAt: "stage_changed_at",
} satisfies Record<keyof Changes, keyof ApiLead>;

export async function listLeads(): Promise<Lead[]> {
  return (await request<ApiLead[]>("GET")).map(fromApi);
}

export async function createLead(input: LeadInput): Promise<Lead> {
  return fromApi(await request<ApiLead>("POST", "", toApi(input)));
}

/** Save an edit. Sends only what changed, so it can't undo a teammate's edit to another field. */
export async function updateLead(lead: Lead, input: LeadInput): Promise<Lead> {
  const changes = changedFields(input, lead);
  if (Object.keys(changes).length === 0) return lead;
  return fromApi(await request<ApiLead>("PATCH", `/${lead.id}`, toApi(changes)));
}

export async function changeLeadStage(id: string, stage: LeadStage): Promise<Lead> {
  return fromApi(await request<ApiLead>("PATCH", `/${id}`, toApi({ stage })));
}

/** Undo an edit or a move: put back the old values of the fields it changed, dates included. */
export async function revertLead(before: Lead, after: Lead): Promise<Lead> {
  const changes = changedFields(before, after);
  if (Object.keys(changes).length === 0) return before;
  return fromApi(await request<ApiLead>("POST", `/${before.id}/revert`, toApi(changes)));
}

export async function removeLead(id: string): Promise<void> {
  await request("DELETE", `/${id}`);
}

export async function restoreLead(id: string): Promise<Lead> {
  return fromApi(await request<ApiLead>("POST", `/${id}/restore`));
}

/** Add or replace a lead in a list, in pod-api's order: most recently moved first. */
export function placeLead(leads: Lead[], lead: Lead): Lead[] {
  return [...leads.filter((l) => l.id !== lead.id), lead].sort(
    (a, b) => Date.parse(b.stageChangedAt) - Date.parse(a.stageChangedAt) || Number(b.id) - Number(a.id),
  );
}

/** How a lead should look once moved, to show before the save finishes. */
export function movedLead(lead: Lead, stage: LeadStage): Lead {
  const now = new Date().toISOString();
  return {
    ...lead,
    stage,
    stageChangedAt: now,
    signedUpAt: stage === "signed_up" ? now : stage === "outreach" ? null : lead.signedUpAt,
    closedAt: stage === "closed" ? now : null,
  };
}

function changedFields(next: Changes, current: Lead): Changes {
  return Object.fromEntries(
    Object.entries(next).filter(
      ([key, value]) => key in API_NAMES && value !== current[key as keyof Changes],
    ),
  );
}

function toApi(changes: Changes) {
  return {
    lead: Object.fromEntries(
      Object.entries(changes).map(([key, value]) => [API_NAMES[key as keyof Changes], value]),
    ),
  };
}

function fromApi(lead: ApiLead): Lead {
  return {
    id: String(lead.id),
    name: lead.name,
    type: lead.lead_type,
    niche: lead.niche,
    stage: lead.stage,
    contact: lead.contact,
    email: lead.email,
    owner: lead.owner_name,
    nextStep: lead.next_step,
    notes: lead.notes,
    createdAt: lead.created_at,
    signedUpAt: lead.signed_up_at,
    closedAt: lead.closed_at,
    stageChangedAt: lead.stage_changed_at,
  };
}

async function request<T>(method: string, path = "", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(BASE + path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new LeadError(0, "Can't reach POD. Check your connection and try again.");
  }
  if (response.status === 401) {
    throw new LeadError(401, "You've been signed out. Sign in from another tab, then try again here.");
  }
  if (response.status === 404) {
    throw new LeadError(404, "That lead was removed. Reload the page to see the latest board.");
  }
  if (!response.ok) {
    const failure = (await response.json().catch(() => null)) as { messages?: string[] } | null;
    const shown = response.status === 422 || response.status === 503 ? failure?.messages?.join(". ") : null;
    throw new LeadError(response.status, shown || "Something went wrong. Try again.");
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}
