import type { CSSProperties } from "react";
import { Icon } from "../core/Icon";

export type ProgressStepsProps = {
  steps?: string[];
  current?: number;
  style?: CSSProperties;
};

export function ProgressSteps({ steps = [], current = 0, style }: ProgressStepsProps) {
  return (
    <ol style={{ display: "flex", gap: 0, listStyle: "none", margin: 0, padding: 0, width: "100%", ...style }}>
      {steps.map((s, i) => {
        const done = i < current;
        const on = i === current;
        return (
          <li key={s} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
            <div
              style={{
                height: 3,
                background: done ? "var(--ink-900)" : on ? "var(--sunset-500)" : "var(--bone-300)",
                marginRight: i < steps.length - 1 ? 6 : 0,
                borderRadius: 2,
                transition: "background var(--dur-base) var(--ease-out)",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <span
                style={{
                  font: "400 11px/1 var(--font-mono)",
                  letterSpacing: ".1em",
                  color: on ? "var(--text-accent)" : "var(--text-tertiary)",
                }}
              >
                {done ? <Icon name="check" size={12} /> : String(i + 1).padStart(2, "0")}
              </span>
              <span
                style={{
                  font: (on ? "500" : "400") + " 13px/1.2 var(--font-sans)",
                  color: done || on ? "var(--text-primary)" : "var(--text-tertiary)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {s}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
