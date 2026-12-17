// ============================================================================
// Wortara — study preferences (level, daily goal, timezone)
// Plain module shared by the server actions and the client forms.
// ============================================================================

export const CEFR_LEVEL_OPTIONS = ["A1", "A2"] as const;
export const DAILY_GOAL_OPTIONS = [5, 10, 15, 20] as const;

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
