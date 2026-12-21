// Lead storage for the admin Leads board.
//
// DEMO ONLY: leads are kept in this browser's localStorage, so they are not
// private, not shared between people, and not protected by any admin check.
// Swap these functions for calls to a real API (with server-side admin checks
// and validation) before using the board for real leads. Every function is
// async so the board does not need to change when that happens.
import { sampleLeads } from "./sample";
import {
  LEAD_STAGES,
  LEAD_TYPES,
  type Lead,
  type LeadInput,
  type LeadSnapshot,
  type LeadStage,
} from "./types";

const STORAGE_KEY = "pod.admin.leads.v1";

export const NAME_REQUIRED = "Add the show or brand name to save this lead.";

/** Seed the invented sample leads into an empty board. */
export const usesSampleData =
  import.meta.env.DEV || import.meta.env.VITE_SAMPLE_LEADS === "true";

/** Raised when input breaks a rule; its message is safe to show people. */
export class LeadValidationError extends Error {}

export interface LeadChange {
  leads: Lead[];
  lead: Lead;
  previous: LeadSnapshot;
}

export async function listLeads(): Promise<Lead[]> {
  return read();
}

export async function createLead(input: LeadInput): Promise<{ leads: Lead[]; lead: Lead }> {
  const fields = clean(input);
  const now = new Date().toISOString();
  const lead = enterStage(
    {
      ...fields,
      id: crypto.randomUUID(),
      stage: "outreach",
      createdAt: now,
      signedUpAt: null,
      closedAt: null,
    },
    fields.stage,
    now,
  );
  const leads = [lead, ...read()];
  write(leads);
  return { leads, lead };
}

export async function updateLead(id: string, input: LeadInput): Promise<LeadChange> {
  const { stage, ...fields } = clean(input);
  return change(id, (lead, now) => enterStage({ ...lead, ...fields }, stage, now));
}

export async function changeLeadStage(id: string, stage: LeadStage): Promise<LeadChange> {
  if (!LEAD_STAGES.includes(stage)) throw new LeadValidationError("Pick a stage.");
  return change(id, (lead, now) => enterStage(lead, stage, now));
}

export async function removeLead(id: string): Promise<{ leads: Lead[]; previous: LeadSnapshot }> {
  const leads = read();
  const index = findIndex(leads, id);
  const next = leads.filter((l) => l.id !== id);
  write(next);
  return { leads: next, previous: { lead: leads[index], index } };
}

/** Put a lead back exactly as it was, at its old position (for Undo). */
export async function restoreLead({ lead, index }: LeadSnapshot): Promise<Lead[]> {
  const leads = read().filter((l) => l.id !== lead.id);
  leads.splice(Math.min(index, leads.length), 0, lead);
  write(leads);
  return leads;
}

/**
 * Move a lead to a stage in a list without saving: used to update the board
 * before the save finishes. A moved lead goes to the top of the list.
 */
export function moveInList(leads: Lead[], id: string, stage: LeadStage): Lead[] {
  const lead = leads.find((l) => l.id === id);
  if (!lead || lead.stage === stage) return leads;
  return [enterStage(lead, stage, new Date().toISOString()), ...leads.filter((l) => l.id !== id)];
}

function change(id: string, edit: (lead: Lead, now: string) => Lead): LeadChange {
  const leads = read();
  const index = findIndex(leads, id);
  const old = leads[index];
  const lead = edit(old, new Date().toISOString());
  const next =
    lead.stage === old.stage
      ? leads.map((l) => (l.id === id ? lead : l))
      : [lead, ...leads.filter((l) => l.id !== id)];
  write(next);
  return { leads: next, lead, previous: { lead: old, index } };
}

/** Set the timestamp of the stage a lead enters; clear later ones on a move back. */
function enterStage(lead: Lead, stage: LeadStage, now: string): Lead {
  if (lead.stage === stage) return lead;
  return {
    ...lead,
    stage,
    signedUpAt: stage === "signed_up" ? now : stage === "outreach" ? null : lead.signedUpAt,
    closedAt: stage === "closed" ? now : null,
  };
}

function clean(input: LeadInput): LeadInput {
  const text = (value: string | null) => value?.trim() || null;
  const name = input.name.trim();
  if (!name) throw new LeadValidationError(NAME_REQUIRED);
  if (!LEAD_STAGES.includes(input.stage)) throw new LeadValidationError("Pick a stage.");
  if (!LEAD_TYPES.includes(input.type)) throw new LeadValidationError("Pick creator or advertiser.");
  return {
    name,
    type: input.type,
    stage: input.stage,
    contact: text(input.contact),
    email: text(input.email),
    owner: text(input.owner),
    nextStep: text(input.nextStep),
    notes: text(input.notes),
  };
}

function findIndex(leads: Lead[], id: string): number {
  const index = leads.findIndex((l) => l.id === id);
  if (index === -1) throw new Error("That lead no longer exists.");
  return index;
}

function read(): Lead[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    const seed = usesSampleData ? sampleLeads() : [];
    write(seed);
    return seed;
  }
  const stored: unknown = JSON.parse(raw);
  if (!Array.isArray(stored)) throw new Error("Saved leads are unreadable.");
  return stored.filter(isLead);
}

function write(leads: Lead[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

function isLead(value: unknown): value is Lead {
  const l = value as Partial<Lead> | null;
  return (
    typeof l?.id === "string" &&
    typeof l.name === "string" &&
    LEAD_STAGES.includes(l.stage as LeadStage) &&
    LEAD_TYPES.includes(l.type as Lead["type"]) &&
    typeof l.createdAt === "string"
  );
}
