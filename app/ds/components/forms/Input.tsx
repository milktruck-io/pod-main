import { useId, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import { box, hintStyle, labelStyle } from "./field";

export type InputProps = {
  label?: string;
  hint?: string;
  error?: string;
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  style?: CSSProperties;
};

export function Input({
  label,
  hint,
  error,
  value,
  defaultValue,
  onChange,
  placeholder,
  type = "text",
  disabled,
  style,
}: InputProps) {
  const [f, setF] = useState(false);
  const id = useId();
  return (
    <label htmlFor={id} style={{ display: "flex", flexDirection: "column", gap: 8, ...style }}>
      {label && <span style={labelStyle}>{label}</span>}
      <input
        id={id}
        type={type}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setF(true)}
        onBlur={() => setF(false)}
        style={{ ...box(f, error, disabled), height: "var(--control-h-m)", padding: "0 14px" }}
      />
      {(error || hint) && <span style={hintStyle(error)}>{error || hint}</span>}
    </label>
  );
}
