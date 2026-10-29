import { IconButton } from "~/ds";
import { setTheme, useTheme } from "./theme";

/* Same affordance the design system's own website kit uses: one icon button,
   sun when you are in dark, moon when you are in light. */

export function ThemeToggle({ size = 36 }: { size?: number }) {
  const theme = useTheme();
  const dark = theme === "dark";

  return (
    <IconButton
      icon={dark ? "sun" : "moon"}
      label={dark ? "Light mode" : "Dark mode"}
      variant="outline"
      size={size}
      onClick={() => setTheme(dark ? "light" : "dark")}
    />
  );
}
