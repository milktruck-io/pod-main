import type { CSSProperties, ReactNode } from "react";
import { Icon } from "../core/Icon";

export type DialogProps = {
  open?: boolean;
  title?: ReactNode;
  eyebrow?: string;
  children?: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  width?: number | string;
  inline?: boolean;
  /** Extra styling for the panel — used by the wizards, which need a tall flex body. */
  panelStyle?: CSSProperties;
};

export function Dialog({
  open,
  title,
  eyebrow,
  children,
  actions,
  onClose,
  width = 480,
  inline,
  panelStyle,
}: DialogProps) {
  if (!open) return null;
  const panel = (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.stopPropagation()}
      style={{
        width,
        maxWidth: "100%",
        background: "var(--surface-raised)",
        borderRadius: "var(--radius-l)",
        boxShadow: "var(--shadow-overlay)",
        padding: 32,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        position: "relative",
        ...panelStyle,
      }}
    >
      {onClose && (
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          style={{
            position: "absolute",
            top: 18,
            right: 18,
            width: 32,
            height: 32,
            borderRadius: 99,
            border: 0,
            background: "transparent",
            cursor: "pointer",
            color: "var(--text-secondary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1,
          }}
        >
          <Icon name="x" size={18} />
        </button>
      )}
      {eyebrow && (
        <span
          style={{
            font: "400 11px/1 var(--font-mono)",
            letterSpacing: ".14em",
            textTransform: "uppercase",
            color: "var(--text-tertiary)",
          }}
        >
          {eyebrow}
        </span>
      )}
      {title && (
        <h3 style={{ font: "400 30px/1.1 var(--font-display)", letterSpacing: "-0.015em", margin: 0, paddingRight: 32 }}>
          {title}
        </h3>
      )}
      <div style={{ font: "400 15px/1.55 var(--font-sans)", color: "var(--text-secondary)", minHeight: 0 }}>
        {children}
      </div>
      {actions && <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>{actions}</div>}
    </div>
  );
  if (inline) return panel;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--scrim)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        zIndex: 100,
      }}
    >
      {panel}
    </div>
  );
}
