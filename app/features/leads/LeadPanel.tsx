import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { NAME_REQUIRED } from "./store";
import {
  LEAD_STAGES,
  LEAD_TYPES,
  STAGE_LABELS,
  TYPE_LABELS,
  type Lead,
  type LeadInput,
  type LeadStage,
  type LeadType,
} from "./types";

type Draft = {
  stage: LeadStage;
  type: LeadType;
  name: string;
  niche: string;
  contact: string;
  email: string;
  owner: string;
  nextStep: string;
  notes: string;
};

type TextField = Exclude<keyof Draft, "stage" | "type" | "notes">;

const FIELDS: [TextField, string, string][] = [
  ["name", "Show or brand", "text"],
  ["niche", "Niche", "text"],
  ["contact", "Contact person", "text"],
  ["email", "Email", "email"],
  ["owner", "Owner", "text"],
  ["nextStep", "Next step", "text"],
];

type LeadPanelProps = {
  /** The lead to edit, or null to add one. */
  lead: Lead | null;
  /** Resolve to an error message to show, or null once saved. */
  onSave: (input: LeadInput) => Promise<string | null>;
  onRemove: () => Promise<string | null>;
  onClose: () => void;
};

export default function LeadPanel({ lead, onSave, onRemove, onClose }: LeadPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [draft, setDraft] = useState<Draft>(() => ({
    stage: lead?.stage ?? "outreach",
    type: lead?.type ?? "creator",
    name: lead?.name ?? "",
    niche: lead?.niche ?? "",
    contact: lead?.contact ?? "",
    email: lead?.email ?? "",
    owner: lead?.owner ?? "",
    nextStep: lead?.nextStep ?? "",
    notes: lead?.notes ?? "",
  }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // A modal <dialog> keeps focus inside it and makes the page behind inert.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    nameRef.current?.focus();
    return () => dialog?.close();
  }, []);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (error === NAME_REQUIRED && key === "name") setError("");
  };

  const run = async (task: () => Promise<string | null>) => {
    setBusy(true);
    const message = await task();
    // On success the panel closes; on failure it stays open with the text intact.
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!draft.name.trim()) {
      setError(NAME_REQUIRED);
      nameRef.current?.focus();
      return;
    }
    const optional = (value: string) => value.trim() || null;
    run(() =>
      onSave({
        name: draft.name,
        type: draft.type,
        niche: optional(draft.niche),
        stage: draft.stage,
        contact: optional(draft.contact),
        email: optional(draft.email),
        owner: optional(draft.owner),
        nextStep: optional(draft.nextStep),
        notes: optional(draft.notes),
      }),
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className="lead-panel"
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Escape: let the page unmount the panel so focus goes back properly.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // The form fills the dialog, so a click on the dialog itself is the backdrop.
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <form className="lead-panel__form" onSubmit={submit} noValidate>
        <div className="lead-panel__head">
          <h2 id={titleId} className="lead-panel__title">
            {lead ? "Edit lead" : "Add lead"}
          </h2>
          <button type="button" className="pill pill--outline" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="segmented" role="group" aria-label="Stage">
          {LEAD_STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              className="segmented__option"
              aria-pressed={draft.stage === stage}
              onClick={() => set("stage", stage)}
            >
              {STAGE_LABELS[stage]}
            </button>
          ))}
        </div>

        <div className="segmented" role="group" aria-label="Lead type">
          {LEAD_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className="segmented__option"
              aria-pressed={draft.type === type}
              onClick={() => set("type", type)}
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        {FIELDS.map(([key, label, type]) => (
          <label key={key} className="lead-panel__field">
            {label}
            <input
              ref={key === "name" ? nameRef : undefined}
              className="lead-panel__input"
              type={type}
              value={draft[key]}
              required={key === "name"}
              aria-invalid={key === "name" && error === NAME_REQUIRED ? true : undefined}
              autoComplete="off"
              onChange={(event) => set(key, event.target.value)}
            />
          </label>
        ))}

        <label className="lead-panel__field">
          Notes
          <textarea
            className="lead-panel__input"
            rows={4}
            value={draft.notes}
            onChange={(event) => set("notes", event.target.value)}
          />
        </label>

        <div role="alert" className="lead-panel__error">
          {error}
        </div>

        <div className="lead-panel__actions">
          <button type="submit" className="pill pill--solid pill--large" disabled={busy}>
            {busy ? "Saving…" : "Save lead"}
          </button>
          {lead && (
            <button
              type="button"
              className="pill pill--outline pill--large"
              disabled={busy}
              onClick={() => run(onRemove)}
            >
              Remove lead
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
