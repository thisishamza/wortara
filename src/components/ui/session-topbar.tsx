import type { ReactNode } from "react";

interface SessionTopbarProps {
  /** Badge, type label or scope label shown on the left. */
  left: ReactNode;
  /** Progress text shown on the right, e.g. "3 of 10 · 30%". */
  counter: ReactNode;
  percent: number;
  ariaLabel?: string;
}

/** Shared top bar for session, study and quiz runners: label + progress bar. */
export function SessionTopbar({ left, counter, percent, ariaLabel }: SessionTopbarProps) {
  return (
    <div className="card stack gap14" style={{ padding: "18px 22px" }}>
      <div className="row between">
        <span>{left}</span>
        <span className="muted" style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
          {counter}
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel}
      >
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
