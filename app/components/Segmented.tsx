import type { CSSProperties } from "react";
import "./Segmented.css";

type SegmentedProps<T extends string> = {
  /** Names the group for screen readers. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A row of choices where the highlight slides to the one you pick. */
export default function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  const position = {
    "--count": options.length,
    "--index": options.findIndex((option) => option.value === value),
  } as CSSProperties;

  return (
    <div className="segmented" role="group" aria-label={label} style={position}>
      <span className="segmented__thumb" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="segmented__option"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
