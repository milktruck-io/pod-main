import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./Icon";

const SIZES = {
  s: { h: "var(--control-h-s)", px: 14, fs: 13 },
  m: { h: "var(--control-h-m)", px: 22, fs: 15 },
  l: { h: "var(--control-h-l)", px: 30, fs: 16 },
} as const;

const VARIANTS = {
  primary: { bg: "var(--ink-900)", fg: "var(--bone-100)", bd: "var(--ink-900)", hbg: "var(--ink-700)" },
  accent: { bg: "var(--sunset-500)", fg: "var(--text-on-accent)", bd: "var(--sunset-500)", hbg: "var(--sunset-600)" },
  secondary: { bg: "transparent", fg: "var(--ink-900)", bd: "var(--ink-900)", hbg: "var(--bone-200)" },
  ghost: { bg: "transparent", fg: "var(--ink-900)", bd: "transparent", hbg: "var(--bone-200)" },
  inverse: { bg: "var(--bone-100)", fg: "var(--ink-900)", bd: "var(--bone-100)", hbg: "var(--bone-50)" },
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: string;
  iconRight?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
  onClick?: () => void;
  type?: "button" | "submit";
  title?: string;
};

export function Button({
  variant = "primary",
  size = "m",
  iconLeft,
  iconRight,
  disabled,
  fullWidth,
  children,
  style,
  onClick,
  type = "button",
  ...rest
}: ButtonProps) {
  const [hover, setHover] = useState(false);
  const [press, setPress] = useState(false);
  const v = VARIANTS[variant] || VARIANTS.primary;
  const s = SIZES[size] || SIZES.m;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false);
        setPress(false);
      }}
      onMouseDown={() => setPress(true)}
      onMouseUp={() => setPress(false)}
      style={{
        display: fullWidth ? "flex" : "inline-flex",
        width: fullWidth ? "100%" : undefined,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: s.h,
        padding: "0 " + s.px + "px",
        font: "500 " + s.fs + "px/1 var(--font-sans)",
        letterSpacing: "-0.005em",
        color: v.fg,
        background: hover && !disabled ? v.hbg : v.bg,
        border: "1.5px solid " + v.bd,
        borderRadius: "var(--radius-pill)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transform: press && !disabled ? "scale(0.98)" : "none",
        transition: "background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)",
        whiteSpace: "nowrap",
        ...style,
      }}
      {...rest}
    >
      {iconLeft && <Icon name={iconLeft} size={s.fs + 2} />}
      {children}
      {iconRight && (
        <Icon
          name={iconRight}
          size={s.fs + 2}
          style={{
            transform: hover ? "translateX(2px)" : "none",
            transition: "transform var(--dur-base) var(--ease-out)",
          }}
        />
      )}
    </button>
  );
}
