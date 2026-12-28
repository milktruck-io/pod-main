import { useRef, useState, type FormEvent, type HTMLAttributes } from "react";
import Segmented from "~/components/Segmented";
import SidePanel from "~/components/SidePanel";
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

type TextKey = Exclude<keyof Draft, "stage" | "type">;

const STAGE_OPTIONS = LEAD_STAGES.map((value) => ({ value, label: STAGE_LABELS[value] }));
const TYPE_OPTIONS = LEAD_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] }));

type LeadPanelProps = {
  /** The lead to edit, or null to add one. */
  lead: Lead | null;
  /** The stage a new lead starts in. */
  stage: LeadStage;
  /** Resolve to an error message to show, or null once saved. */
  onSave: (input: LeadInput) => Promise<string | null>;
  onRemove: () => Promise<string | null>;
  /** Set to slide the panel away; onClosed is called once it's gone. */
  closing: boolean;
  onClose: () => void;
  onClosed: () => void;
};

export default function LeadPanel({ lead, stage, onSave, onRemove, closing, onClose, onClosed }: LeadPanelProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft>(() => ({
    stage: lead?.stage ?? stage,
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

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (error === NAME_REQUIRED && key === "name") setError("");
  };

  const run = async (task: () => Promise<string | null>) => {
    setBusy(true);
    setError("");
    const message = await task();
    // On success the panel closes; on failure it stays open with the text intact.
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy || closing) return;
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

  const nameMissing = error === NAME_REQUIRED;

  const input = (key: TextKey) => ({
    className: "lead-form__input",
    value: draft[key],
    autoComplete: "off",
    onChange: (event: { target: { value: string } }) => set(key, event.target.value),
  });

  const field = (
    key: TextKey,
    label: string,
    placeholder?: string,
    kind?: { type: "email"; inputMode: HTMLAttributes<HTMLInputElement>["inputMode"] },
  ) => (
    <label className="lead-form__field">
      {label}
      <input type="text" placeholder={placeholder} {...kind} {...input(key)} />
    </label>
  );

  return (
    <SidePanel title={lead ? "Edit lead" : "Add lead"} closing={closing} onClose={onClose} onClosed={onClosed}>
      <form className="lead-form" onSubmit={submit} noValidate>
        <div className="lead-form__body">
          <label className="lead-form__field">
            Show or brand
            <input
              {...input("name")}
              ref={nameRef}
              data-autofocus
              type="text"
              className="lead-form__input lead-form__input--name"
              required
              aria-invalid={nameMissing || undefined}
              aria-describedby={nameMissing ? "lead-form-error" : undefined}
            />
          </label>

          <div className="lead-form__field">
            <span aria-hidden="true">Type</span>
            <Segmented label="Type" options={TYPE_OPTIONS} value={draft.type} onChange={(v) => set("type", v)} />
          </div>

          <div className="lead-form__field">
            <span aria-hidden="true">Stage</span>
            <Segmented label="Stage" options={STAGE_OPTIONS} value={draft.stage} onChange={(v) => set("stage", v)} />
          </div>

          {field("niche", "Niche", "True crime, running, skincare")}

          <fieldset className="lead-form__group">
            <legend>Who to talk to</legend>
            <div className="lead-form__pair">
              {field("contact", "Contact person")}
              {field("email", "Email", undefined, { type: "email", inputMode: "email" })}
            </div>
          </fieldset>

          <fieldset className="lead-form__group">
            <legend>What happens next</legend>
            <div className="lead-form__pair">
              {field("owner", "Owner", "Who has this one")}
              {field("nextStep", "Next step", "Send the deck")}
            </div>
            <label className="lead-form__field">
              Notes
              <textarea rows={4} {...input("notes")} />
            </label>
          </fieldset>
        </div>

        <footer className="lead-form__foot">
          <div role="alert" id="lead-form-error" className="lead-form__error">
            {error}
          </div>
          <div className="lead-form__actions">
            {lead && (
              <button type="button" className="pill lead-form__remove" disabled={busy} onClick={() => run(onRemove)}>
                Remove lead
              </button>
            )}
            <button type="submit" className="pill pill--accent pill--large" disabled={busy}>
              {busy ? "Saving…" : "Save lead"}
            </button>
          </div>
        </footer>
      </form>
    </SidePanel>
  );
}
