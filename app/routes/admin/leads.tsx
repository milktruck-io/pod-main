import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { useOutletContext } from "react-router";
import LeadCard from "~/features/leads/LeadCard";
import LeadPanel from "~/features/leads/LeadPanel";
import {
  changeLeadStage,
  createLead,
  LeadError,
  listLeads,
  movedLead,
  placeLead,
  removeLead,
  restoreLead,
  revertLead,
  updateLead,
} from "~/features/leads/store";
import {
  STAGE_LABELS,
  type Lead,
  type LeadInput,
  type LeadStage,
  type LeadType,
} from "~/features/leads/types";
import { ThemedSpray } from "~/theme";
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

const reason = (error: unknown) =>
  error instanceof LeadError ? error.message : "Something went wrong. Try again.";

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
      (error: unknown) => {
        if (!live) return;
        // Signed out since the page loaded: reloading leads to the sign-in page.
        if (error instanceof LeadError && error.status === 401) window.location.reload();
        else setStatus("error");
      },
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
  const undoWith = (restore: () => Promise<Lead>, focus: FocusTarget) => async () => {
    try {
      const restored = await restore();
      pendingFocus.current = focus;
      setLeads((current) => placeLead(current, restored));
      setToast({ tone: "info", message: "Change undone." });
    } catch (error) {
      setToast({
        tone: "error",
        message: `Couldn't undo that change. ${reason(error)}`,
        undo: undoWith(restore, focus),
      });
    }
  };

  /** Undo adding a lead, by removing it again. */
  const undoAdd = (id: string) => async () => {
    try {
      await removeLead(id);
      pendingFocus.current = "add";
      setLeads((current) => current.filter((l) => l.id !== id));
      setToast({ tone: "info", message: "Change undone." });
    } catch (error) {
      setToast({
        tone: "error",
        message: `Couldn't undo that change. ${reason(error)}`,
        undo: undoAdd(id),
      });
    }
  };

  async function move(lead: Lead, stage: LeadStage, focusAfter = false) {
    if (lead.stage === stage) return;
    setLeads((current) => placeLead(current, movedLead(lead, stage)));
    if (focusAfter) pendingFocus.current = { leadId: lead.id };
    try {
      const saved = await changeLeadStage(lead.id, stage);
      setLeads((current) => placeLead(current, saved));
      setToast({
        tone: "info",
        message: `${lead.name} moved to ${STAGE_LABELS[stage]}.`,
        undo: undoWith(() => revertLead(lead, saved), { leadId: lead.id }),
      });
    } catch (error) {
      setLeads((current) => placeLead(current, lead));
      setToast({
        tone: "error",
        message: `Couldn't move ${lead.name}, so it's back in ${STAGE_LABELS[lead.stage]}. ${reason(error)}`,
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
        const lead = await updateLead(editing, input);
        setLeads((current) => placeLead(current, lead));
        setToast({
          tone: "info",
          message: `${lead.name} saved.`,
          undo: undoWith(() => revertLead(editing, lead), { leadId: lead.id }),
        });
      } else {
        const lead = await createLead(input);
        setLeads((current) => placeLead(current, lead));
        setToast({
          tone: "info",
          message: `${lead.name} added to ${STAGE_LABELS[lead.stage]}.`,
          undo: undoAdd(lead.id),
        });
      }
      closePanel();
      return null;
    } catch (error) {
      return `Couldn't save this lead. Your changes are still here. ${reason(error)}`;
    }
  }

  async function remove(): Promise<string | null> {
    const lead = panel?.lead;
    if (!lead) return null;
    try {
      await removeLead(lead.id);
      setLeads((current) => current.filter((l) => l.id !== lead.id));
      setToast({
        tone: "info",
        message: `${lead.name} removed.`,
        undo: undoWith(() => restoreLead(lead.id), { leadId: lead.id }),
      });
      closePanel("add");
      return null;
    } catch (error) {
      return `Couldn't remove this lead. ${reason(error)}`;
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
        <ThemedSpray palette="dusk" preset="corner" intensity={0.6} />

        <div className="leads__title-row">
          <div className="leads__title-block">
            <div className="pod-eyebrow">Admin</div>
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
          <div className="segmented" role="group" aria-label="Lead type">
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
                  <div className="pod-eyebrow">Stage {column.number}</div>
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
