const weekdayFormatter = new Intl.DateTimeFormat("en-GB", { weekday: "short" });

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export type DayCell = {
  /** YYYY-MM-DD, matches the `date` field of daily activity rows */
  iso: string;
  weekday: string;
  day: number;
  isToday: boolean;
};

/**
 * The last `n` calendar days, oldest first (the last item is today).
 * Uses the server's local date, so make sure it agrees with how
 * daily_study_activity.date is written.
 */
export function lastNDays(n: number, now: Date = new Date()): DayCell[] {
  const out: DayCell[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    out.push({
      iso: toIso(d),
      weekday: weekdayFormatter.format(d),
      day: d.getDate(),
      isToday: i === 0,
    });
  }
  return out;
}