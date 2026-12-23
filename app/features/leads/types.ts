export const LEAD_STAGES = ["outreach", "signed_up", "closed"] as const;
export const LEAD_TYPES = ["creator", "advertiser"] as const;

export type LeadStage = (typeof LEAD_STAGES)[number];
export type LeadType = (typeof LEAD_TYPES)[number];

export interface Lead {
  id: string;
  /** Show or brand. Required. */
  name: string;
  type: LeadType;
  /** What the show or brand is about, e.g. "True crime". */
  niche: string | null;
  stage: LeadStage;
  contact: string | null;
  email: string | null;
  owner: string | null;
  nextStep: string | null;
  notes: string | null;
  /** ISO timestamps. A stage's timestamp is set when the lead enters it. */
  createdAt: string;
  signedUpAt: string | null;
  closedAt: string | null;
  /** When it entered its current stage. The board is sorted by this. */
  stageChangedAt: string;
}

/** The fields a person edits. Timestamps are set by pod-api. */
export type LeadInput = Pick<
  Lead,
  "name" | "type" | "niche" | "stage" | "contact" | "email" | "owner" | "nextStep" | "notes"
>;

export const STAGE_LABELS: Record<LeadStage, string> = {
  outreach: "Outreach",
  signed_up: "Signed up",
  closed: "Closed",
};

export const TYPE_LABELS: Record<LeadType, string> = {
  creator: "Creator",
  advertiser: "Advertiser",
};
