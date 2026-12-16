import { addDays, localDateInTimeZone } from "../learning/streak";

const weekdayFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  timeZone: "UTC",
});

export type DayCell = {
  /** YYYY-MM-DD, matches the `date` field of daily activity rows */
  iso: string;
  weekday: string;
  day: number;
  isToday: boolean;
};

/**
 * The last `n` calendar days in the learner's timezone, oldest first (the last
 * item is today). Uses the same "today" rule as the daily activity rows, so
 * the chart and the streak agree near midnight.
 */
export function lastNDays(n: number, timeZone: string = "UTC", now: Date = new Date()): DayCell[] {
  const todayIso = localDateInTimeZone(now, timeZone);
  const out: DayCell[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const iso = addDays(todayIso, -i);
    // Midday UTC keeps the weekday independent of the timezone offset.
    const d = new Date(`${iso}T12:00:00Z`);
    out.push({
      iso,
      weekday: weekdayFormatter.format(d),
      day: d.getUTCDate(),
      isToday: i === 0,
    });
  }
  return out;
}
