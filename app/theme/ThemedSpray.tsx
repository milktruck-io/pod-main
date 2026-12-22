import { Spray } from "~/ds";
import type { SprayProps } from "~/ds";
import { useTheme } from "./theme";

/* The brand rule for the spray motif is that on warm black it switches to a
   `screen` blend and drops the paper grain — a multiply grain over a dark page
   just reads as mud. Encapsulated here so no page has to remember it. */

export function ThemedSpray(props: SprayProps) {
  const dark = useTheme() === "dark";

  return <Spray blend={dark ? "screen" : "normal"} grain={!dark} {...props} />;
}
