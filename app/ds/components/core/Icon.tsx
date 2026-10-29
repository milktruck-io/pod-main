import type { CSSProperties } from "react";

const BASE = "https://unpkg.com/lucide-static@0.460.0/icons/";

export type IconProps = {
  name: string;
  size?: number;
  color?: string;
  style?: CSSProperties;
};

export function Icon({ name, size = 18, color = "currentColor", style, ...rest }: IconProps) {
  const url = "url(" + BASE + name + ".svg)";
  return (
    <span
      aria-hidden="true"
      {...rest}
      style={{
        display: "inline-block",
        flex: "none",
        width: size,
        height: size,
        background: color,
        WebkitMask: url + " center/contain no-repeat",
        mask: url + " center/contain no-repeat",
        ...style,
      }}
    />
  );
}
