import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

const V = {
  default: {
    background: "var(--surface-raised)",
    border: "1px solid var(--border-default)",
    color: "var(--text-primary)",
  },
  sunken: {
    background: "var(--surface-sunken)",
    border: "1px solid transparent",
    color: "var(--text-primary)",
  },
  inverse: {
    background: "var(--surface-inverse)",
    border: "1px solid var(--surface-inverse)",
    color: "var(--text-inverse)",
  },
  outline: {
    background: "transparent",
    border: "1.5px solid var(--ink-900)",
    color: "var(--text-primary)",
  },
  sky: {
    background: "var(--sky-100)",
    border: "1px solid transparent",
    color: "var(--text-primary)",
  },
} as const;

export type CardVariant = keyof typeof V;

export type CardProps = {
  variant?: CardVariant;
  padding?: number | string;
  radius?: string;
  interactive?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
  onClick?: () => void;
};

export function Card({
  variant = "default",
  padding = 32,
  radius = "var(--radius-l)",
  interactive,
  children,
  style,
  onClick,
}: CardProps) {
  const [h, setH] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        ...V[variant],
        borderRadius: radius,
        padding,
        transition: "transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out)",
        transform: interactive && h ? "translateY(-2px)" : "none",
        boxShadow: interactive && h ? "var(--shadow-m)" : "none",
        cursor: interactive ? "pointer" : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
