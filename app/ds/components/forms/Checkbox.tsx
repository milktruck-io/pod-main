import { useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { Icon } from "../core/Icon";

export type CheckboxProps = {
  label?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
  disabled?: boolean;
  style?: CSSProperties;
};

export function Checkbox({ label, checked, defaultChecked, onChange, disabled, style }: CheckboxProps) {
  const [inner, setInner] = useState(!!defaultChecked);
  const on = checked ?? inner;
  const toggle = () => {
    if (disabled) return;
    setInner(!on);
    onChange?.(!on);
  };
  return (
    <label
      onClick={(e: MouseEvent) => {
        e.preventDefault();
        toggle();
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        font: "400 15px/1.3 var(--font-sans)",
        ...style,
      }}
    >
      <span
        role="checkbox"
        aria-checked={on}
        style={{
          width: 20,
          height: 20,
          borderRadius: "var(--radius-xs)",
          border: "1.5px solid var(--ink-900)",
          background: on ? "var(--ink-900)" : "transparent",
          color: "var(--bone-100)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flex: "none",
          transition: "background var(--dur-fast) var(--ease-out)",
        }}
      >
        {on && <Icon name="check" size={14} />}
      </span>
      {label}
    </label>
  );
}
