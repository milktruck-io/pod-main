import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

export type TagProps = {
  children?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  mono?: boolean;
  style?: CSSProperties;
};

export function Tag({ children, selected, onClick, mono, style }: TagProps) {
  const [h, setH] = useState(false);
  return (
    <span
      role={onClick ? "button" : undefined}
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        height: 30,
        padding: "0 12px",
        borderRadius: "var(--radius-pill)",
        border: "1px solid " + (selected ? "var(--ink-900)" : "var(--border-default)"),
        background: selected ? "var(--ink-900)" : h && onClick ? "var(--bone-200)" : "transparent",
        color: selected ? "var(--bone-100)" : "var(--ink-900)",
        font: mono ? "400 11px/1 var(--font-mono)" : "400 13px/1 var(--font-sans)",
        letterSpacing: mono ? "0.12em" : 0,
        textTransform: mono ? "uppercase" : "none",
        cursor: onClick ? "pointer" : "default",
        transition: "background var(--dur-fast) var(--ease-out)",
        ...style,
      }}
    >
      {children}
    </span>
  );
}
