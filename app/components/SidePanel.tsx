import { useEffect, useId, useRef, type ReactNode } from "react";
import { Spray } from "~/ds";
import "./SidePanel.css";

/** Matches the closing animation in SidePanel.css. */
const CLOSE_MS = 220;

type SidePanelProps = {
  title: string;
  /** Set to slide the panel away. onClosed is called once it's gone. */
  closing: boolean;
  /** The person asked to close it: Escape, the close button or a click outside. */
  onClose: () => void;
  onClosed: () => void;
  children: ReactNode;
};

/** A modal panel that slides in from the right. */
export default function SidePanel({ title, closing, onClose, onClosed, children }: SidePanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A modal <dialog> keeps focus inside it and makes the page behind inert.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => dialog?.close();
  }, []);

  const onClosedRef = useRef(onClosed);
  useEffect(() => {
    onClosedRef.current = onClosed;
  });

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => {
      // Closed first: until then the page behind is inert and can't take focus.
      dialogRef.current?.close();
      onClosedRef.current();
    }, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  return (
    <dialog
      ref={dialogRef}
      className={closing ? "side-panel side-panel--closing" : "side-panel"}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Escape: let the page unmount the panel so focus goes back properly.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // The content fills the dialog, so a click on the dialog itself is the backdrop.
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="side-panel__sheet">
        <header className="side-panel__head">
          <Spray palette="ember" preset="corner" intensity={0.9} blend="screen" grain={false} />
          <h2 id={titleId} className="side-panel__title">
            {title}
          </h2>
          <button type="button" className="side-panel__close" aria-label="Close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
