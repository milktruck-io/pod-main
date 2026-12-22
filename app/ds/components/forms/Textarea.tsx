import { useId, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import { box, hintStyle, labelStyle } from "./field";

export type TextareaProps = {
  label?: string;
  hint?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
  style?: CSSProperties;
};

export function Textarea({
  label,
  hint,
  error,
  value,
  defaultValue,
  onChange,
  placeholder,
  rows = 4,
  style,
}: TextareaProps) {
  const [f, setF] = useState(false);
  const id = useId();
  return (
    <label htmlFor={id} style={{ display: "flex", flexDirection: "column", gap: 8, ...style }}>
      {label && <span style={labelStyle}>{label}</span>}
      <textarea
        id={id}
        rows={rows}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        onFocus={() => setF(true)}
        onBlur={() => setF(false)}
        style={{ ...box(f, error), padding: "12px 14px", resize: "vertical" }}
      />
      {(error || hint) && <span style={hintStyle(error)}>{error || hint}</span>}
    </label>
  );
}
