import type { PointerEvent } from "react";
import { STAGE_LABELS, TYPE_LABELS, type Lead, type LeadStage } from "./types";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const day = (iso: string | null) => (iso ? dateFormat.format(new Date(iso)) : "");

function stageDate(lead: Lead) {
  if (lead.stage === "closed") return `Closed ${day(lead.closedAt)}`;
  if (lead.stage === "signed_up") return `Signed up ${day(lead.signedUpAt)}`;
  return `Added ${day(lead.createdAt)}`;
}

type LeadCardProps = {
  lead: Lead;
  /** The stage the card action moves the lead to. Null shows "On the team". */
  nextStage: LeadStage | null;
  onOpen: (lead: Lead) => void;
  onMove: (lead: Lead, stage: LeadStage) => void;
  /** True while it is being carried. */
  held: boolean;
  onPress: (lead: Lead, event: PointerEvent<HTMLElement>) => void;
};

export default function LeadCard({ lead, nextStage, onOpen, onMove, held, onPress }: LeadCardProps) {
  const action = nextStage && `Mark ${STAGE_LABELS[nextStage].toLowerCase()}`;

  return (
    <div
      className="lead-slot"
      data-lead-id={lead.id}
      data-held={held || undefined}
      onPointerDown={(event) => onPress(lead, event)}
      onClick={(event) => {
        // Anywhere on the card opens it. The buttons do their own thing.
        if (!(event.target as Element).closest("button")) onOpen(lead);
      }}
    >
      <article className="lead-card">
        <div className="lead-card__meta">
          <span>{TYPE_LABELS[lead.type]}</span>
          <span>{stageDate(lead)}</span>
        </div>
        <div className="lead-card__head">
          <h3 className="lead-card__name">{lead.name}</h3>
          <button
            type="button"
            className="lead-card__edit"
            aria-haspopup="dialog"
            aria-label={`Edit ${lead.name}`}
            onClick={() => onOpen(lead)}
          >
            Edit
          </button>
        </div>
        {lead.niche && <div className="lead-card__niche">{lead.niche}</div>}
        {lead.contact && <div className="lead-card__contact">{lead.contact}</div>}
        {lead.nextStep && <div>{lead.nextStep}</div>}
        <div className="lead-card__foot">
          <span className="lead-card__owner">{lead.owner ?? "Unassigned"}</span>
          {nextStage ? (
            <button
              type="button"
              className="lead-card__action"
              aria-label={`${action}: ${lead.name}`}
              onClick={() => onMove(lead, nextStage)}
            >
              {action}
            </button>
          ) : (
            <span className="lead-card__done">On the team</span>
          )}
        </div>
      </article>
    </div>
  );
}
