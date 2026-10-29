import type { CSSProperties } from "react";

export type WordmarkProps = {
  size?: number;
  color?: string;
  style?: CSSProperties;
};

export function Wordmark({ size = 28, color = "currentColor", style }: WordmarkProps) {
  return (
    <span
      aria-label="POD"
      style={{
        font: "400 " + size + "px/1 var(--font-display)",
        letterSpacing: "-0.04em",
        color,
        display: "inline-block",
        ...style,
      }}
    >
      pod
    </span>
  );
}
