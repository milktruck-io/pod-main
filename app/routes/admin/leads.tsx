import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { useOutletContext } from "react-router";
import LeadCard from "~/features/leads/LeadCard";
import LeadPanel from "~/features/leads/LeadPanel";
import {
  changeLeadStage,
  createLead,
  LeadValidationError,
  listLeads,
  moveInList,
  removeLead,
  restoreLead,
  updateLead,
  usesSampleData,
} from "~/features/leads/store";
import {
  STAGE_LABELS,
  type Lead,
  type LeadInput,
  type LeadStage,
  type LeadType,
} from "~/features/leads/types";
import type { AdminOutletContext } from "./layout";
import "~/features/leads/leads.css";

export function meta() {
  return [{ title: "Leads | POD Admin" }, { name: "robots", content: "noindex" }];
}

const COLUMNS: {
  stage: LeadStage;
  number: string;
  intro: string;
  empty: string;
  next: LeadStage | null;
}[] = [
  {
    stage: "outreach",
    number: "01",
    intro: "People we want to reach.",
    empty: "No leads here. Add one or drag a card in.",
    next: "signed_up",
  },
  {
    stage: "signed_up",
    number: "02",
    intro: "Signed up, not closed yet.",
    empty: "No leads here. Drag a card in once they sign up.",
    next: "closed",
  },
  {
    stage: "closed",
    number: "03",
    intro: "Closed clients. Part of the team.",
    empty: "No closed clients here yet.",
    next: null,
  },
];

const FILTERS: { value: LeadType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "creator", label: "Creators" },
  { value: "advertiser", label: "Advertisers" },
];

type Toast = { message: string; tone: "info" | "error"; undo?: () => void };
/** Where focus goes after the board changes: a lead's name, or Add lead. */
type FocusTarget = { leadId: string } | "add" | null;

const SAVE_FAILED = "Couldn't save this lead. Your changes are still here. Try again.";

export default function Leads() {
  const { setLeadCount } = useOutletContext<AdminOutletContext>();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LeadType | "all">("all");
  const [panel, setPanel] = useState<{ lead: Lead | null } | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const draggedId = useRef<string | null>(null);
  const panelOpener = useRef<FocusTarget>(null);
  const pendingFocus = useRef<FocusTarget>(null);

  useEffect(() => {
    let live = true;
    listLeads().then(
      (loaded) => {
        if (!live) return;
        setLeads(loaded);
        setStatus("ready");
      },
      () => live && setStatus("error"),
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  useEffect(() => {
    setLeadCount(status === "ready" ? leads.length : null);
  }, [leads.length, setLeadCount, status]);

  useEffect(() => () => setLeadCount(null), [setLeadCount]);

  // Cards can change columns, which remounts them, so focus is restored after render.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const name =
      target !== "add" &&
      document.querySelector<HTMLButtonElement>(
        `[data-lead-id="${CSS.escape(target.leadId)}"] .lead-card__name`,
      );
    (name || addButtonRef.current)?.focus();
  });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter(
      (lead) =>
        (filter === "all" || lead.type === filter) &&
        (!q || [lead.name, lead.contact, lead.owner].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [leads, query, filter]);

  const filtering = query.trim() !== "" || filter !== "all";

  /** Undo a saved change; afterwards focus goes to `focus`, since the Undo button disappears. */
  const undoWith = (restore: () => Promise<Lead[]>, focus: FocusTarget) => async () => {
    try {
      const restored = await restore();
      pendingFocus.current = focus;
      setLeads(restored);
      setToast({ tone: "info", message: "Change undone." });
    } catch {
      setToast({ tone: "error", message: "Couldn't undo that change. Try again.", undo: undoWith(restore, focus) });
    }
  };

  async function move(lead: Lead, stage: LeadStage, focusAfter = false) {
    if (lead.stage === stage) return;
    const before = leads;
    setLeads(moveInList(before, lead.id, stage));
    if (focusAfter) pendingFocus.current = { leadId: lead.id };
    try {
      const { leads: saved, previous } = await changeLeadStage(lead.id, stage);
      setLeads(saved);
      setToast({
        tone: "info",
        message: `${lead.name} moved to ${STAGE_LABELS[stage]}.`,
        undo: undoWith(() => restoreLead(previous), { leadId: lead.id }),
      });
    } catch {
      setLeads(before);
      setToast({
        tone: "error",
        message: `Couldn't move ${lead.name}. It's back in ${STAGE_LABELS[lead.stage]}.`,
      });
    }
  }

  function openPanel(lead: Lead | null) {
    panelOpener.current = lead ? { leadId: lead.id } : "add";
    setPanel({ lead });
  }

  function closePanel(focus: FocusTarget = panelOpener.current) {
    pendingFocus.current = focus;
    setPanel(null);
  }

  async function save(input: LeadInput): Promise<string | null> {
    const editing = panel?.lead;
    try {
      if (editing) {
        const { leads: saved, lead, previous } = await updateLead(editing.id, input);
        setLeads(saved);
        setToast({
          tone: "info",
          message: `${lead.name} saved.`,
          undo: undoWith(() => restoreLead(previous), { leadId: lead.id }),
        });
      } else {
        const { leads: saved, lead } = await createLead(input);
        setLeads(saved);
        setToast({
          tone: "info",
          message: `${lead.name} added to ${STAGE_LABELS[lead.stage]}.`,
          undo: undoWith(async () => (await removeLead(lead.id)).leads, "add"),
        });
      }
      closePanel();
      return null;
    } catch (error) {
      return error instanceof LeadValidationError ? error.message : SAVE_FAILED;
    }
  }

  async function remove(): Promise<string | null> {
    const lead = panel?.lead;
    if (!lead) return null;
    try {
      const { leads: saved, previous } = await removeLead(lead.id);
      setLeads(saved);
      setToast({
        tone: "info",
        message: `${lead.name} removed.`,
        undo: undoWith(() => restoreLead(previous), { leadId: lead.id }),
      });
      closePanel("add");
      return null;
    } catch {
      return "Couldn't remove this lead. Try again.";
    }
  }

  const startDrag = (lead: Lead, event: DragEvent) => {
    draggedId.current = lead.id;
    event.dataTransfer.setData("text/plain", lead.id);
    event.dataTransfer.effectAllowed = "move";
  };

  const drop = (stage: LeadStage) => (event: DragEvent) => {
    event.preventDefault();
    const lead = leads.find((l) => l.id === draggedId.current);
    draggedId.current = null;
    if (lead) move(lead, stage);
  };

  return (
    <div className="leads">
      <header className="leads__header">
        <div className="leads__orb leads__orb--obsidian" aria-hidden="true" />
        <div className="leads__orb leads__orb--ember" aria-hidden="true" />
        <svg className="leads__grain" aria-hidden="true" width="100%" height="100%">
          <filter id="leads-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#leads-grain)" />
        </svg>

        <div className="leads__title-row">
          <div className="leads__title-block">
            <div className="leads__eyebrow">
              [ Admin / Leads ]&nbsp; [ {usesSampleData ? "Sample data" : "Saved in this browser"} ]
            </div>
            <h1 className="leads__title">Leads</h1>
          </div>
          <button
            ref={addButtonRef}
            type="button"
            className="pill pill--solid pill--large"
            aria-haspopup="dialog"
            disabled={status !== "ready"}
            onClick={() => openPanel(null)}
          >
            Add lead
          </button>
        </div>

        <div className="leads__tools">
          <label className="leads__search">
            <span className="visually-hidden">Search leads</span>
            <input
              type="search"
              className="leads__search-input"
              placeholder="Search show, brand or person"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="segmented segmented--on-black" role="group" aria-label="Lead type">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                className="segmented__option segmented__option--compact"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {status === "loading" && (
        <p className="leads__state" role="status">
          Loading leads…
        </p>
      )}

      {status === "error" && (
        <div className="leads__state" role="alert">
          <p>Couldn't load leads.</p>
          <button
            type="button"
            className="pill pill--outline pill--large"
            onClick={() => {
              setStatus("loading");
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}

      {status === "ready" && (
        <div className="leads__board">
          {COLUMNS.map((column) => {
            const cards = visible.filter((lead) => lead.stage === column.stage);
            const headingId = `leads-col-${column.stage}`;
            return (
              <section
                key={column.stage}
                className={`leads__column leads__column--${column.stage}`}
                aria-labelledby={headingId}
                onDragOver={(event) => event.preventDefault()}
                onDrop={drop(column.stage)}
              >
                <div className="leads__column-head">
                  <div className="leads__stage-number">Stage {column.number}</div>
                  <div className="leads__column-title">
                    <h2 id={headingId}>{STAGE_LABELS[column.stage]}</h2>
                    <span aria-label={`${cards.length} shown`}>{cards.length}</span>
                  </div>
                  <p className="leads__column-intro">{column.intro}</p>
                </div>
                <div className="leads__cards">
                  {cards.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      nextStage={column.next}
                      onOpen={openPanel}
                      onMove={(l, stage) => move(l, stage, true)}
                      onDragStart={startDrag}
                    />
                  ))}
                  {cards.length === 0 && (
                    <p className="leads__empty">{filtering ? "No matching leads." : column.empty}</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {panel && (
        <LeadPanel
          lead={panel.lead}
          onSave={save}
          onRemove={remove}
          onClose={() => closePanel()}
        />
      )}

      <div role="status" className="leads__toast-region">
        {toast && (
          <div className={`leads__toast leads__toast--${toast.tone}`}>
            <span>{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                className="leads__toast-button"
                onClick={() => {
                  const undo = toast.undo;
                  setToast(null);
                  undo?.();
                }}
              >
                Undo
              </button>
            )}
            <button
              type="button"
              className="leads__toast-dismiss"
              aria-label="Dismiss message"
              onClick={() => setToast(null)}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
