// ============================================================================
// Wortara — M5 streaks & daily progress (Phase 6)
// Pure functions. An activity day is any day with at least one answered word
// (a daily session, a quiz, or a self-paced study card all count). Date
// strings are YYYY-MM-DD in the learner's saved timezone (caller computes
// "today" with the user's tz — see localDateInTimeZone).
// ============================================================================

export interface StreakResult {
  current: number;
  longest: number;
}

/**
 * Today's date (YYYY-MM-DD) in the given IANA timezone.
 * Falls back to UTC when the timezone is invalid.
 */
export function localDateInTimeZone(date: Date, timeZone: string): string {
  try {
    // en-CA renders as YYYY-MM-DD
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/** Add days to a YYYY-MM-DD string. */
export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Compute current and longest streaks from the set of days on which the
 * learner answered at least one word.
 *
 * - Duplicate dates are ignored (one activity row per day; the DB primary
 *   key on (user_id, activity_date) plus upserts prevent duplicates).
 * - If today has no activity yet, the current streak is measured from
 *   yesterday (a day in progress never breaks a streak).
 * - An empty history yields 0/0.
 */
export function computeStreaks(activityDays: string[], today: string): StreakResult {
  const days = Array.from(new Set(activityDays)).sort();
  if (days.length === 0) return { current: 0, longest: 0 };

  // Longest run over consecutive calendar days.
  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i] === addDays(days[i - 1], 1)) {
      run += 1;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
  }

  // Current run: walk back from today (or yesterday when today pending).
  const todayDone = days.includes(today);
  const anchor = todayDone ? today : addDays(today, -1);
  let current = 0;
  let cursor = anchor;
  const daySet = new Set(days);
  while (daySet.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest: Math.max(longest, current) };
}

/**
 * Whether the meaningful daily goal is complete.
 * Rule (documented):
 *   total interactions (correct + incorrect) >= 1
 *   AND new words introduced >= planned new target
 *   AND reviews completed >= planned review target
 * Review-only days qualify when the review goal is met (planned new target
 * is 0 when the session planned no new words).
 */
export function isDailyGoalCompleted(input: {
  correct: number;
  incorrect: number;
  newWordsIntroduced: number;
  plannedNewTarget: number;
  reviewsCompleted: number;
  plannedReviewTarget: number;
}): boolean {
  const interactions = input.correct + input.incorrect;
  if (interactions < 1) return false;
  if (input.newWordsIntroduced < input.plannedNewTarget) return false;
  if (input.reviewsCompleted < input.plannedReviewTarget) return false;
  return true;
}
