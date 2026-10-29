import type { CSSProperties } from "react";
import { Icon } from "../core/Icon";

const I = {
  success: ["check", "var(--moss-100)"],
  info: ["info", "var(--sky-300)"],
  warning: ["clock", "var(--ochre-100)"],
  danger: ["alert-circle", "var(--sunset-300)"],
} as const;

export type ToastTone = keyof typeof I;

export type ToastProps = {
  tone?: ToastTone;
  title?: string;
  message?: string;
  action?: string;
  onAction?: () => void;
  onClose?: () => void;
  style?: CSSProperties;
};

export function Toast({ tone = "success", title, message, action, onAction, onClose, style }: ToastProps) {
  const [ic, c] = I[tone] || I.success;
  return (
    <div
      role="status"
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        padding: "14px 16px",
        width: 360,
        maxWidth: "100%",
        background: "var(--surface-inverse)",
        color: "var(--text-inverse)",
        border: "1px solid var(--border-inverse)",
        borderRadius: "var(--radius-m)",
        boxShadow: "var(--shadow-overlay)",
        ...style,
      }}
    >
      <Icon name={ic} size={18} color={c} style={{ marginTop: 1 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
        <span style={{ font: "500 14px/1.3 var(--font-sans)" }}>{title}</span>
        {message && (
          <span style={{ font: "400 13px/1.4 var(--font-sans)", color: "var(--text-inverse-secondary)" }}>
            {message}
          </span>
        )}
        {action && (
          <button
            type="button"
            onClick={onAction}
            style={{
              alignSelf: "flex-start",
              marginTop: 6,
              padding: 0,
              border: 0,
              background: "none",
              color: "var(--sunset-300)",
              font: "500 13px var(--font-sans)",
              cursor: "pointer",
            }}
          >
            {action}
          </button>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onClose}
          style={{
            border: 0,
            background: "none",
            color: "var(--text-inverse-secondary)",
            cursor: "pointer",
            padding: 2,
          }}
        >
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
}
