import { useState } from "react";
import type { CSSProperties } from "react";

export type SwitchProps = {
  label?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
  disabled?: boolean;
  style?: CSSProperties;
};

export function Switch({ label, checked, defaultChecked, onChange, disabled, style }: SwitchProps) {
  const [inner, setInner] = useState(!!defaultChecked);
  const on = checked ?? inner;
  return (
    <label
      onClick={() => {
        if (disabled) return;
        setInner(!on);
        onChange?.(!on);
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        font: "400 15px/1.3 var(--font-sans)",
        ...style,
      }}
    >
      <span
        role="switch"
        aria-checked={on}
        style={{
          width: 40,
          height: 24,
          borderRadius: 99,
          background: on ? "var(--ink-900)" : "var(--bone-300)",
          position: "relative",
          transition: "background var(--dur-base) var(--ease-out)",
          flex: "none",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: on ? 19 : 3,
            width: 18,
            height: 18,
            borderRadius: 99,
            background: on ? "var(--sunset-500)" : "var(--bone-50)",
            transition: "left var(--dur-base) var(--ease-out), background var(--dur-base) var(--ease-out)",
          }}
        />
      </span>
      {label}
    </label>
  );
}
