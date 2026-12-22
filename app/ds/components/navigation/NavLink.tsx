import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

export type NavLinkProps = {
  href?: string;
  children?: ReactNode;
  active?: boolean;
  inverse?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
};

export function NavLink({ href = "#", children, active, inverse, onClick, style }: NavLinkProps) {
  const [h, setH] = useState(false);
  const base = inverse ? "var(--bone-100)" : "var(--ink-900)";
  return (
    <a
      href={href}
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        color: base,
        opacity: active || h ? 1 : 0.66,
        textDecoration: "none",
        font: "400 14px/1 var(--font-sans)",
        transition: "opacity var(--dur-fast) var(--ease-out)",
        ...style,
      }}
    >
      {children}
    </a>
  );
}
