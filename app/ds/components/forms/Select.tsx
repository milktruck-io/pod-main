import { useId, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import { Icon } from "../core/Icon";
import { box, hintStyle, labelStyle, optLabel, optValue } from "./field";
import type { Option } from "./field";

export type SelectProps = {
  label?: string;
  hint?: string;
  error?: string;
  options?: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
  placeholder?: string;
  style?: CSSProperties;
};

export function Select({
  label,
  hint,
  error,
  options = [],
  value,
  defaultValue,
  onChange,
  placeholder = "Choose one",
  style,
}: SelectProps) {
  const [f, setF] = useState(false);
  const id = useId();
  return (
    <label htmlFor={id} style={{ display: "flex", flexDirection: "column", gap: 8, ...style }}>
      {label && <span style={labelStyle}>{label}</span>}
      <span style={{ position: "relative", display: "block" }}>
        <select
          id={id}
          value={value}
          defaultValue={value === undefined ? (defaultValue ?? "") : undefined}
          onChange={onChange}
          onFocus={() => setF(true)}
          onBlur={() => setF(false)}
          style={{
            ...box(f, error),
            height: "var(--control-h-m)",
            padding: "0 40px 0 14px",
            appearance: "none",
            WebkitAppearance: "none",
            cursor: "pointer",
          }}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={optValue(o)} value={optValue(o)}>
              {optLabel(o)}
            </option>
          ))}
        </select>
        <Icon
          name="chevron-down"
          size={16}
          style={{
            position: "absolute",
            right: 14,
            top: "50%",
            marginTop: -8,
            pointerEvents: "none",
            color: "var(--text-secondary)",
          }}
        />
      </span>
      {(error || hint) && <span style={hintStyle(error)}>{error || hint}</span>}
    </label>
  );
}
