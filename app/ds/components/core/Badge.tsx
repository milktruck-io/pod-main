import type { CSSProperties, ReactNode } from "react";

const T = {
  neutral: ["var(--bone-200)", "var(--ink-800)"],
  success: ["var(--status-success-bg)", "var(--status-success-fg)"],
  warning: ["var(--status-warning-bg)", "var(--status-warning-fg)"],
  danger: ["var(--status-danger-bg)", "var(--status-danger-fg)"],
  info: ["var(--status-info-bg)", "var(--status-info-fg)"],
  accent: ["var(--sunset-500)", "var(--text-on-accent)"],
  inverse: ["var(--ink-900)", "var(--bone-100)"],
} as const;

export type BadgeTone = keyof typeof T;

export type BadgeProps = {
  tone?: BadgeTone;
  dot?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
};

export function Badge({ tone = "neutral", dot, children, style }: BadgeProps) {
  const [bg, fg] = T[tone] || T.neutral;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: 24,
        padding: "0 10px",
        borderRadius: "var(--radius-pill)",
        background: bg,
        color: fg,
        font: "500 12px/1 var(--font-sans)",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {dot && <span style={{ width: 6, height: 6, borderRadius: 99, background: "currentColor" }} />}
      {children}
    </span>
  );
}
