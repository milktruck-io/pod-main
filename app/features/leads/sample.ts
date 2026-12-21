import type { Lead, LeadStage, LeadType } from "./types";

// Invented leads for local demos only. The store seeds them in development,
// or when VITE_SAMPLE_LEADS=true. Never ship them as real data.
type Row = [LeadStage, LeadType, string, string, string, string, string, string?, string?];

const ROWS: Row[] = [
  // stage, type, name, contact, next step, owner, added, signed up, closed
  ["outreach", "creator", "Slow Burn History", "Nadia Okafor", "Send intro email", "Dana", "2026-12-18"],
  ["outreach", "creator", "Garage Theory", "Will Prentiss", "Follow up on first email", "Marcus", "2026-12-16"],
  ["outreach", "advertiser", "Fernway Coffee", "Joan Teller", "Find the right contact", "Dana", "2026-12-15"],
  ["outreach", "creator", "The Long Table", "Priya Raman", "Message on Instagram", "Marcus", "2026-12-12"],
  ["outreach", "advertiser", "Holt Bicycles", "Sam Ibarra", "Send network overview", "Dana", "2026-12-10"],
  ["signed_up", "creator", "Night Shift Radio", "Theo Lindqvist", "Review application", "Dana", "2026-12-05", "2026-12-17"],
  ["signed_up", "creator", "Unpaved", "Carmen Ruiz", "Book onboarding call", "Marcus", "2026-12-02", "2026-12-14"],
  ["signed_up", "advertiser", "Marrow Kitchen", "Alex Dunn", "Send campaign proposal", "Marcus", "2026-11-30", "2026-12-11"],
  ["signed_up", "creator", "Second Draft", "Imani Cole", "Waiting on signed terms", "Dana", "2026-11-28", "2026-12-09"],
  ["closed", "creator", "Deep Field", "Jonas Beck", "First ad read in January", "Marcus", "2026-11-10", "2026-11-24", "2026-12-13"],
  ["closed", "advertiser", "Northbound Supply", "Renee Walsh", "Campaign kickoff call", "Dana", "2026-11-04", "2026-11-18", "2026-12-08"],
  ["closed", "creator", "Small Hours", "Leah Moreno", "Set up POD Wallet", "Dana", "2026-10-29", "2026-11-12", "2026-12-03"],
];

const at = (day: string | undefined) => (day ? `${day}T15:00:00.000Z` : null);

export function sampleLeads(): Lead[] {
  return ROWS.map(([stage, type, name, contact, nextStep, owner, added, signedUp, closed], i) => ({
    id: `sample-${i + 1}`,
    name,
    type,
    stage,
    contact,
    email: `${contact.split(" ")[0].toLowerCase()}@example.com`,
    owner,
    nextStep,
    notes: null,
    createdAt: at(added)!,
    signedUpAt: at(signedUp),
    closedAt: at(closed),
  }));
}
