import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

export type TooltipProps = {
  content?: ReactNode;
  children?: ReactNode;
  placement?: "top" | "bottom";
  style?: CSSProperties;
};

export function Tooltip({ content, children, placement = "top", style }: TooltipProps) {
  const [o, setO] = useState(false);
  const pos = placement === "bottom" ? { top: "calc(100% + 8px)" } : { bottom: "calc(100% + 8px)" };
  return (
    <span
      onMouseEnter={() => setO(true)}
      onMouseLeave={() => setO(false)}
      onFocus={() => setO(true)}
      onBlur={() => setO(false)}
      style={{ position: "relative", display: "inline-flex", ...style }}
    >
      {children}
      <span
        role="tooltip"
        style={{
          position: "absolute",
          left: "50%",
          ...pos,
          transform: "translateX(-50%) translateY(" + (o ? 0 : placement === "bottom" ? -4 : 4) + "px)",
          opacity: o ? 1 : 0,
          pointerEvents: "none",
          transition: "opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)",
          background: "var(--ink-900)",
          color: "var(--bone-100)",
          font: "400 12px/1.35 var(--font-sans)",
          padding: "7px 10px",
          borderRadius: "var(--radius-s)",
          whiteSpace: "nowrap",
          zIndex: 20,
        }}
      >
        {content}
      </span>
    </span>
  );
}
