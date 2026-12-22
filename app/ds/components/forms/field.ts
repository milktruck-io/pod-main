import type { CSSProperties } from "react";

/** Shared field chrome for Input / Textarea / Select — keeps the three identical. */
export const labelStyle: CSSProperties = {
  font: "500 13px/1.2 var(--font-sans)",
  color: "var(--text-primary)",
};

export const hintStyle = (err?: string): CSSProperties => ({
  font: "400 12px/1.4 var(--font-sans)",
  color: err ? "var(--status-danger-fg)" : "var(--text-tertiary)",
});

export const box = (f: boolean, err?: string, dis?: boolean): CSSProperties => ({
  width: "100%",
  border: "1px solid " + (err ? "var(--status-danger-fg)" : f ? "var(--ink-900)" : "var(--border-default)"),
  background: dis ? "var(--surface-sunken)" : "var(--surface-raised)",
  borderRadius: "var(--radius-s)",
  font: "400 15px/1.4 var(--font-sans)",
  color: "var(--text-primary)",
  outline: "none",
  boxShadow: f ? "0 0 0 3px rgba(226,88,42,.18)" : "none",
  transition: "border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)",
  opacity: dis ? 0.6 : 1,
});

export type Option = string | { value: string; label: string };
export const optValue = (o: Option) => (typeof o === "string" ? o : o.value);
export const optLabel = (o: Option) => (typeof o === "string" ? o : o.label);
