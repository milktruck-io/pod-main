import { useState } from "react";
import type { CSSProperties } from "react";
import { Icon } from "./Icon";

const MAP = {
  ghost: ["transparent", "var(--ink-900)", "transparent", "var(--bone-200)"],
  outline: ["transparent", "var(--ink-900)", "var(--border-default)", "var(--bone-200)"],
  solid: ["var(--ink-900)", "var(--bone-100)", "var(--ink-900)", "var(--ink-700)"],
} as const;

export type IconButtonVariant = keyof typeof MAP;

export type IconButtonProps = {
  icon: string;
  label: string;
  variant?: IconButtonVariant;
  size?: number;
  onClick?: () => void;
  style?: CSSProperties;
  disabled?: boolean;
};

export function IconButton({
  icon,
  label,
  variant = "ghost",
  size = 40,
  onClick,
  style,
  ...rest
}: IconButtonProps) {
  const [h, setH] = useState(false);
  const [bg, fg, bd, hbg] = MAP[variant] || MAP.ghost;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "var(--radius-pill)",
        background: h ? hbg : bg,
        color: fg,
        border: "1px solid " + bd,
        cursor: "pointer",
        transition: "background var(--dur-fast) var(--ease-out)",
        padding: 0,
        ...style,
      }}
      {...rest}
    >
      <Icon name={icon} size={Math.round(size * 0.45)} />
    </button>
  );
}
