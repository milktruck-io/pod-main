import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router";
import Segmented from "~/components/Segmented";
import { Spray } from "~/ds";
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
import { useCardDrag, useGlide } from "~/features/leads/useBoardMotion";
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
    empty: "No leads here yet.",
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

// Orange flooding in from the right, clear of the title and search on the left.
const BANNER_SPRAY = [
  { x: "100%", y: "10%", r: 640, c: 0 },
  { x: "78%", y: "120%", r: 460, c: 0 },
  { x: "104%", y: "80%", r: 300, c: 1 },
];

type Toast = { message: string; tone: "info" | "error"; undo?: () => void };
/** Where focus goes after the board changes: a lead's Edit button, or a column's add button. */
type FocusTarget = { leadId: string } | { addTo: LeadStage } | null;

const reason = (error: unknown) =>
  error instanceof LeadError ? error.message : "Something went wrong. Try again.";

export default function Leads() {
  const { setLeadCount } = useOutletContext<AdminOutletContext>();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LeadType | "all">("all");
  const [panel, setPanel] = useState<{ lead: Lead | null; stage: LeadStage; closing?: boolean } | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const rememberPlaces = useGlide(boardRef);
  /** Where focus goes once the open panel has closed. */
  const panelFocus = useRef<FocusTarget>(null);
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
    const edit =
      "leadId" in target &&
      document.querySelector<HTMLElement>(`[data-lead-id="${CSS.escape(target.leadId)}"] .lead-card__edit`);
    // The lead may be hidden by the search or filter.
    const add = document.querySelector<HTMLElement>(
      "addTo" in target ? `[data-stage="${target.addTo}"] .leads__add` : ".leads__add",
    );
    (edit || add)?.focus();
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

  /** Change the leads, with cards gliding to their new places. */
  const rearrange = (change: (current: Lead[]) => Lead[]) => {
    rememberPlaces();
    setLeads(change);
  };

  /** Undo a saved change; afterwards focus goes to `focus`, since the Undo button disappears. */
  const undoWith = (restore: () => Promise<Lead>, focus: FocusTarget) => async () => {
    try {
      const restored = await restore();
      pendingFocus.current = focus;
      rearrange((current) => placeLead(current, restored));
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
  const undoAdd = (lead: Lead) => async () => {
    try {
      await removeLead(lead.id);
      pendingFocus.current = { addTo: lead.stage };
      rearrange((current) => current.filter((l) => l.id !== lead.id));
      setToast({ tone: "info", message: "Change undone." });
    } catch (error) {
      setToast({
        tone: "error",
        message: `Couldn't undo that change. ${reason(error)}`,
        undo: undoAdd(lead),
      });
    }
  };

  async function move(lead: Lead, stage: LeadStage, focusAfter = false) {
    if (lead.stage === stage) return;
    rearrange((current) => placeLead(current, movedLead(lead, stage)));
    if (focusAfter) pendingFocus.current = { leadId: lead.id };
    try {
      const saved = await changeLeadStage(lead.id, stage);
      // It is already in place, so this only fills in the saved dates.
      setLeads((current) => placeLead(current, saved));
      setToast({
        tone: "info",
        message: `${lead.name} moved to ${STAGE_LABELS[stage]}.`,
        undo: undoWith(() => revertLead(lead, saved), { leadId: lead.id }),
      });
    } catch (error) {
      rearrange((current) => placeLead(current, lead));
      setToast({
        tone: "error",
        message: `Couldn't move ${lead.name}, so it's back in ${STAGE_LABELS[lead.stage]}. ${reason(error)}`,
      });
    }
  }

  function openLead(lead: Lead) {
    panelFocus.current = { leadId: lead.id };
    setPanel({ lead, stage: lead.stage });
  }

  function addLead(stage: LeadStage) {
    panelFocus.current = { addTo: stage };
    setPanel({ lead: null, stage });
  }

  // The panel slides away first; onPanelClosed then removes it.
  const closePanel = () => setPanel((current) => current && { ...current, closing: true });

  function onPanelClosed() {
    pendingFocus.current = panelFocus.current;
    setPanel(null);
  }

  async function save(input: LeadInput): Promise<string | null> {
    const editing = panel?.lead;
    try {
      if (editing) {
        const lead = await updateLead(editing, input);
        rearrange((current) => placeLead(current, lead));
        setToast({
          tone: "info",
          message: `${lead.name} saved.`,
          undo: undoWith(() => revertLead(editing, lead), { leadId: lead.id }),
        });
      } else {
        const lead = await createLead(input);
        rearrange((current) => placeLead(current, lead));
        setToast({
          tone: "info",
          message: `${lead.name} added to ${STAGE_LABELS[lead.stage]}.`,
          undo: undoAdd(lead),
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
      rearrange((current) => current.filter((l) => l.id !== lead.id));
      setToast({
        tone: "info",
        message: `${lead.name} removed.`,
        undo: undoWith(() => restoreLead(lead.id), { leadId: lead.id }),
      });
      panelFocus.current = { addTo: lead.stage };
      closePanel();
      return null;
    } catch (error) {
      return `Couldn't remove this lead. ${reason(error)}`;
    }
  }

  const { held, press } = useCardDrag(boardRef, rememberPlaces, (lead, stage) => move(lead, stage));

  return (
    <div className="leads" data-dragging={held ? "" : undefined}>
      <header className="leads__header">
        <Spray
          palette="ember"
          blobs={BANNER_SPRAY}
          blend="screen"
          grain={false}
          style={{ maskImage: "var(--banner-mask, none)" }}
        />

        <h1 className="leads__title">Leads</h1>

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
          <Segmented
            label="Lead type"
            options={FILTERS}
            value={filter}
            onChange={(value) => {
              rememberPlaces();
              setFilter(value);
            }}
          />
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
        <div ref={boardRef} className="leads__board">
          {COLUMNS.map((column) => {
            const cards = visible.filter((lead) => lead.stage === column.stage);
            const landing = held?.over === column.stage && held.from !== column.stage;
            const headingId = `leads-col-${column.stage}`;
            return (
              <section
                key={column.stage}
                className={`leads__column leads__column--${column.stage}`}
                aria-labelledby={headingId}
                data-stage={column.stage}
                data-landing={landing || undefined}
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
                  {landing && <div className="leads__landing" style={{ height: held.height }} />}
                  {cards.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      nextStage={column.next}
                      onOpen={openLead}
                      onMove={(l, stage) => move(l, stage, true)}
                      held={held?.id === lead.id}
                      onPress={press}
                    />
                  ))}
                  {cards.length === 0 && !landing && (
                    <p className="leads__empty">{filtering ? "No matching leads." : column.empty}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="leads__add"
                  aria-haspopup="dialog"
                  aria-label={`Add lead to ${STAGE_LABELS[column.stage]}`}
                  title="Add lead"
                  onClick={() => addLead(column.stage)}
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </section>
            );
          })}
        </div>
      )}

      {panel && (
        <LeadPanel
          lead={panel.lead}
          stage={panel.stage}
          closing={Boolean(panel.closing)}
          onSave={save}
          onRemove={remove}
          onClose={closePanel}
          onClosed={onPanelClosed}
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
