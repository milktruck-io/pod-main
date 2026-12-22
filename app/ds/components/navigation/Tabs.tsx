import { useState } from "react";
import type { CSSProperties } from "react";

export type TabItem = string | { value: string; label: string; count?: number };

export type TabsProps = {
  tabs?: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  style?: CSSProperties;
};

const tabValue = (t: TabItem) => (typeof t === "string" ? t : t.value);
const tabLabel = (t: TabItem) => (typeof t === "string" ? t : t.label);
const tabCount = (t: TabItem) => (typeof t === "string" ? undefined : t.count);

export function Tabs({ tabs = [], value, defaultValue, onChange, style }: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? (tabs[0] ? tabValue(tabs[0]) : ""));
  const cur = value ?? inner;
  return (
    <div role="tablist" style={{ display: "flex", gap: 28, borderBottom: "1px solid var(--border-default)", ...style }}>
      {tabs.map((t) => {
        const v = tabValue(t);
        const c = tabCount(t);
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
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "0 0 14px",
              marginBottom: -1,
              border: 0,
              borderBottom: "1.5px solid " + (on ? "var(--ink-900)" : "transparent"),
              background: "none",
              color: on ? "var(--text-primary)" : "var(--text-tertiary)",
              font: "500 14px/1 var(--font-sans)",
              cursor: "pointer",
              transition: "color var(--dur-fast) var(--ease-out), border-color var(--dur-base) var(--ease-out)",
            }}
          >
            {tabLabel(t)}
            {c != null && (
              <span
                style={{
                  font: "400 11px/1 var(--font-mono)",
                  color: on ? "var(--text-accent)" : "var(--text-tertiary)",
                }}
              >
                {c}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
