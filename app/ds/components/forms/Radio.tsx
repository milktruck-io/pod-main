import { useState } from "react";
import type { CSSProperties } from "react";
import { optLabel, optValue } from "./field";
import type { Option } from "./field";

export type RadioProps = {
  options?: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  name?: string;
  direction?: "row" | "column";
  style?: CSSProperties;
};

export function Radio({ options = [], value, defaultValue, onChange, direction = "column", style }: RadioProps) {
  const [inner, setInner] = useState(defaultValue);
  const cur = value ?? inner;
  return (
    <div
      role="radiogroup"
      style={{ display: "flex", flexDirection: direction, gap: direction === "row" ? 20 : 12, ...style }}
    >
      {options.map((o) => {
        const v = optValue(o);
        const on = cur === v;
        return (
          <label
            key={v}
            onClick={() => {
              setInner(v);
              onChange?.(v);
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              font: "400 15px/1.3 var(--font-sans)",
            }}
          >
            <span
              role="radio"
              aria-checked={on}
              style={{
                width: 20,
                height: 20,
                borderRadius: 99,
                border: "1.5px solid var(--ink-900)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "none",
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 99,
                  background: "var(--sunset-500)",
                  transform: on ? "scale(1)" : "scale(0)",
                  transition: "transform var(--dur-fast) var(--ease-out)",
                }}
              />
            </span>
            {optLabel(o)}
          </label>
        );
      })}
    </div>
  );
}
