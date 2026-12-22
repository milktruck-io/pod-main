import { useState } from "react";
import type { CSSProperties } from "react";
import { optLabel, optValue } from "./field";
import type { Option } from "./field";

export type SegmentedControlProps = {
  options?: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  style?: CSSProperties;
};

export function SegmentedControl({ options = [], value, defaultValue, onChange, style }: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue ?? (options[0] ? optValue(options[0]) : ""));
  const cur = value ?? inner;
  return (
    <div
      role="tablist"
      style={{
        display: "inline-flex",
        padding: 4,
        gap: 4,
        borderRadius: "var(--radius-pill)",
        background: "var(--surface-sunken)",
        ...style,
      }}
    >
      {options.map((o) => {
        const v = optValue(o);
        const on = cur === v;
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => {
              setInner(v);
              onChange?.(v);
            }}
            style={{
              height: 36,
              padding: "0 18px",
              border: 0,
              borderRadius: "var(--radius-pill)",
              background: on ? "var(--ink-900)" : "transparent",
              color: on ? "var(--bone-100)" : "var(--text-secondary)",
              font: "500 14px/1 var(--font-sans)",
              cursor: "pointer",
              transition: "background var(--dur-base) var(--ease-out), color var(--dur-base) var(--ease-out)",
            }}
          >
            {optLabel(o)}
          </button>
        );
      })}
    </div>
  );
}
