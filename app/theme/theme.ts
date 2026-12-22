import { useSyncExternalStore } from "react";

/* Dark mode. The design system ships tokens/theme-dark.css keyed on
   data-theme="dark" on <html> and flips its base ramps there, so every
   component adapts without changes — all this module does is own that
   attribute, persist the choice, and keep React in sync with it.

   There is no [data-theme="light"] block upstream: :root *is* the light
   palette, so "light" is a marker that simply has no rules of its own.

   Default is the viewer's OS preference. Once they pick a side explicitly,
   that choice is remembered and the OS no longer overrides it. */

export type Theme = "light" | "dark";

const KEY = "pod-theme";
const EVENT = "pod-theme-change";

/** Runs in <head> before first paint, so the page never flashes the wrong palette. */
export const THEME_INIT_SCRIPT = `(function(){try{var v=localStorage.getItem("${KEY}");var t=(v==="dark"||v==="light")?v:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

const media = () => window.matchMedia("(prefers-color-scheme: dark)");

/** The explicitly chosen theme, or null while we are still following the OS. */
function stored(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null; // private mode, storage disabled
  }
}

const resolve = (): Theme => stored() ?? (media().matches ? "dark" : "light");

const apply = (theme: Theme) => {
  document.documentElement.setAttribute("data-theme", theme);
};

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* choice just won't survive a reload */
  }
  apply(theme);
  window.dispatchEvent(new Event(EVENT));
}

/** Forget the explicit choice and follow the OS again. */
export function clearTheme() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
  apply(resolve());
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onStoreChange: () => void) {
  const mql = media();
  const onMedia = () => {
    if (!stored()) apply(resolve()); // only follow the OS when unset
    onStoreChange();
  };
  window.addEventListener(EVENT, onStoreChange);
  mql.addEventListener("change", onMedia);
  return () => {
    window.removeEventListener(EVENT, onStoreChange);
    mql.removeEventListener("change", onMedia);
  };
}

/* Read straight off the DOM attribute the head script already set, rather than
   from storage — that keeps a single source of truth and matches what the user
   is actually looking at. */
const getSnapshot = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

/* The server can't know the viewer's preference. It renders light; the head
   script corrects the attribute before paint and useSyncExternalStore
   re-reads it after hydration, so there is no mismatch warning. */
const getServerSnapshot = (): Theme => "light";

export function useTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
