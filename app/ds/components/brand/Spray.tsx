import { Fragment } from "react";
import type { CSSProperties } from "react";

const PAL = {
  sunset: ["#E2582A", "#F4A27A", "#FBE2D3"],
  sky: ["#7F9DB1", "#B6CAD6", "#E3ECF1"],
  dusk: ["#E2582A", "#7F9DB1", "#F4A27A"],
  ember: ["#C8481E", "#E2582A", "#A23A17"],
} as const;

export type SprayBlob = { x: string; y: string; r: number; c: number };

const PRESETS: Record<string, SprayBlob[]> = {
  hero: [
    { x: "84%", y: "26%", r: 560, c: 0 },
    { x: "66%", y: "82%", r: 420, c: 1 },
    { x: "100%", y: "96%", r: 320, c: 2 },
  ],
  corner: [
    { x: "100%", y: "0%", r: 520, c: 0 },
    { x: "82%", y: "18%", r: 300, c: 1 },
  ],
  edge: [
    { x: "0%", y: "100%", r: 560, c: 0 },
    { x: "26%", y: "112%", r: 380, c: 1 },
  ],
  horizon: [
    { x: "14%", y: "110%", r: 620, c: 0 },
    { x: "56%", y: "120%", r: 560, c: 1 },
    { x: "96%", y: "104%", r: 460, c: 2 },
  ],
  center: [
    { x: "50%", y: "50%", r: 420, c: 0 },
    { x: "62%", y: "64%", r: 260, c: 1 },
  ],
};

export type SprayPalette = keyof typeof PAL;
export type SprayPreset = keyof typeof PRESETS;

const hexA = (h: string, a: number) => {
  const n = parseInt(h.slice(1), 16);
  return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
};

export type SprayProps = {
  palette?: SprayPalette;
  preset?: SprayPreset;
  blobs?: SprayBlob[];
  intensity?: number;
  grain?: boolean;
  blend?: CSSProperties["mixBlendMode"];
  style?: CSSProperties;
};

export function Spray({
  palette = "sunset",
  preset = "hero",
  blobs,
  intensity = 1,
  grain = true,
  blend = "normal",
  style,
}: SprayProps) {
  const cols = PAL[palette] || PAL.sunset;
  const list = blobs || PRESETS[preset] || PRESETS.hero;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style }}>
      {list.map((b, i) => {
        const c = cols[b.c % cols.length];
        const core =
          "radial-gradient(circle " + b.r + "px at " + b.x + " " + b.y + ", " + hexA(c, 0.9) + " 0%, " +
          hexA(c, 0.55) + " 32%, " + hexA(c, 0) + " 100%)";
        const speck =
          "radial-gradient(circle " + Math.round(b.r * 1.35) + "px at " + b.x + " " + b.y + ", " + hexA(c, 1) +
          " 0%, " + hexA(c, 0.7) + " 45%, " + hexA(c, 0) + " 100%)";
        return (
          <Fragment key={i}>
            <div
              style={{
                position: "absolute",
                inset: "-10%",
                background: core,
                filter: "blur(var(--spray-blur))",
                opacity: 0.85 * intensity,
                mixBlendMode: blend,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: speck,
                WebkitMaskImage: "var(--texture-speckle)",
                maskImage: "var(--texture-speckle)",
                WebkitMaskSize: "180px",
                maskSize: "180px",
                opacity: 0.55 * intensity,
                mixBlendMode: blend,
              }}
            />
          </Fragment>
        );
      })}
      {grain && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "var(--texture-grain)",
            backgroundSize: "220px",
            opacity: 0.22,
            mixBlendMode: "multiply",
          }}
        />
      )}
    </div>
  );
}
