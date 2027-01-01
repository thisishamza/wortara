// ============================================================================
// Wortara — study preferences (level, daily goal, timezone)
// Plain module shared by the server actions and the client forms.
// ============================================================================

export const CEFR_LEVEL_OPTIONS = ["A1", "A2"] as const;
export const DAILY_GOAL_OPTIONS = [5, 10, 15, 20] as const;

// Common IANA timezones offered in the settings and onboarding dropdowns.
export const TIMEZONE_OPTIONS = [
  "UTC",
  "Europe/London",
  "Europe/Dublin",
  "Europe/Lisbon",
  "Europe/Amsterdam",
  "Europe/Brussels",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Rome",
  "Europe/Vienna",
  "Europe/Zurich",
  "Europe/Prague",
  "Europe/Warsaw",
  "Europe/Budapest",
  "Europe/Stockholm",
  "Europe/Oslo",
  "Europe/Copenhagen",
  "Europe/Helsinki",
  "Europe/Athens",
  "Europe/Bucharest",
  "Europe/Kyiv",
  "Europe/Istanbul",
  "Europe/Moscow",
  "Africa/Cairo",
  "Africa/Lagos",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Asia/Jerusalem",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Jakarta",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Perth",
  "Australia/Sydney",
  "Pacific/Auckland",
  "America/Sao_Paulo",
  "America/Argentina/Buenos_Aires",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Vancouver",
  "America/Toronto",
  "America/Mexico_City",
] as const;

export type CefrLevelOption = (typeof CEFR_LEVEL_OPTIONS)[number];
export type DailyGoalOption = (typeof DAILY_GOAL_OPTIONS)[number];

export interface StudyPreferences {
  currentCefrLevel: string;
  dailyNewWordsTarget: number;
  timezone: string;
  /** false when the learner has no study_preferences row yet (needs onboarding). */
  exists: boolean;
}

export const DEFAULT_STUDY_PREFERENCES: StudyPreferences = {
  currentCefrLevel: "A2",
  dailyNewWordsTarget: 10,
  timezone: "UTC",
  exists: false,
};

export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}
