"use client";

// ============================================================================
// Wortara — year streak calendar (GitHub-style contribution graph)
// Server computes the day cells and month labels. This component draws the
// grid and shows a small hover tooltip with the date and that day's activity.
// ============================================================================

import { useState } from "react";

export type CalendarDayCell = {
  iso: string;
  level: 0 | 1 | 2 | 3 | 4;
  goalCompleted: boolean;
  isToday: boolean;
  /** Formatted date, e.g. "21 Dec 2026". */
  dateLabel: string;
  /** Formatted activity summary, e.g. "46 answers · 2 new · 44 reviews · Goal met". */
  detail: string;
};

interface StreakCalendarProps {
  cells: Array<CalendarDayCell | null>;
  monthLabels: Array<{ week: number; label: string }>;
  ariaLabel: string;
}

type HoverState = {
  x: number;
  y: number;
  below: boolean;
  dateLabel: string;
  detail: string;
};

const TOOLTIP_HALF_WIDTH = 130;

export function StreakCalendar({ cells, monthLabels, ariaLabel }: StreakCalendarProps) {
  const [hover, setHover] = useState<HoverState | null>(null);

  const showTooltip = (el: HTMLElement, cell: CalendarDayCell) => {
    const rect = el.getBoundingClientRect();
    const x = Math.min(
      Math.max(rect.left + rect.width / 2, TOOLTIP_HALF_WIDTH),
      window.innerWidth - TOOLTIP_HALF_WIDTH,
    );
    const below = rect.top < 80;
    setHover({
      x,
      y: below ? rect.bottom : rect.top,
      below,
      dateLabel: cell.dateLabel,
      detail: cell.detail,
    });
  };

  return (
    <>
      <div
        className="streak-calendar-wrap"
        onScroll={() => setHover(null)}
        onMouseLeave={() => setHover(null)}
      >
        <div className="streak-calendar" role="img" aria-label={ariaLabel}>
          <div className="cal-months" aria-hidden="true">
            {monthLabels.map((m) => (
              <span key={m.week} style={{ gridColumnStart: m.week + 1 }}>
                {m.label}
              </span>
            ))}
          </div>
          <div className="cal-weekdays" aria-hidden="true">
            <span style={{ gridRowStart: 1 }}>Mon</span>
            <span style={{ gridRowStart: 3 }}>Wed</span>
            <span style={{ gridRowStart: 5 }}>Fri</span>
          </div>
          <div className="cal-grid">
            {cells.map((cell, index) =>
              cell ? (
                <div
                  key={cell.iso}
                  className={`cal-cell cal-cell--l${cell.level}${cell.goalCompleted ? " is-goal" : ""}${cell.isToday ? " is-today" : ""}`}
                  onMouseEnter={(event) => showTooltip(event.currentTarget, cell)}
                  onMouseLeave={() => setHover(null)}
                />
              ) : (
                <div key={`blank-${index}`} className="cal-cell cal-cell--blank" aria-hidden="true" />
              ),
            )}
          </div>
        </div>
      </div>

      {hover ? (
        <div
          className={`cal-tooltip${hover.below ? " is-below" : ""}`}
          role="tooltip"
          style={{ left: hover.x, top: hover.y }}
        >
          <span className="cal-tooltip-date">{hover.dateLabel}</span>
          <span className="cal-tooltip-detail">{hover.detail}</span>
        </div>
      ) : null}
    </>
  );
}
