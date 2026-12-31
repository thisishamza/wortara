// ============================================================================
// Wortara — Database Types (hand-written for the initial migration)
// Source of truth: supabase/migrations/*.sql
// NOTE: regenerate via `supabase gen types typescript` after future migrations.
//
// books / chapters / vocabulary_entries are shared content (no user_id);
// everything below Profile + StudyPreference is per-user learning state.
// ============================================================================

export interface Profile {
  user_id: string;
  display_name: string | null;
  native_language: string;
  target_language: string;
  created_at: string;
  updated_at: string;
}

export interface StudyPreference {
  user_id: string;
  current_cefr_level: string;
  preferred_study_language: string;
  daily_new_words_target: number;
  timezone: string;
  examination_goal: string | null;
  created_at: string;
  updated_at: string;
}

export interface Book {
  id: string;
  title: string;
  edition: string | null;
  volume: string | null;
  level: string | null;
  source: string | null;
  license_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Chapter {
  id: string;
  book_id: string;
  level: string;
  number: string | null;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface VocabularyEntry {
  id: string;
  book_id: string | null;
  chapter_id: string | null;
  lemma: string;
  article: "der" | "die" | "das" | null;
  plural: string | null;
  verb_forms: Record<string, unknown> | null;
  meaning: string;
  translation: string | null;
  example_sentence: string | null;
  example_translation: string | null;
  pos: string | null;
  level: string | null;
  audio_url: string | null;
  image_url: string | null;
  source: string | null;
  enrichment_status: "draft" | "reviewed" | "published";
  created_at: string;
  updated_at: string;
}

export interface VocabularyDetail {
  vocabulary_entry_id: string;
  where_you_see: string | null;
  breakdown: unknown;
  memory_trick: string | null;
  common_pairings: unknown;
  verb_forms: unknown;
  noun_forms: unknown;
  adjective_forms: unknown;
  ipa: string | null;
  usage_note: string | null;
  relations: unknown;
  sources: unknown;
  content_key: string | null;
  review_status: "draft" | "reviewed" | "published";
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserVocabularyProgress {
  id: string;
  user_id: string;
  vocabulary_entry_id: string;
  status: "new" | "learning" | "review" | "relearning";
  introduced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewHistoryEntry {
  id: string;
  user_id: string;
  vocabulary_entry_id: string;
  exercise_type: string;
  correctness: boolean;
  fsrs_rating: number;
  reviewed_at: string;
}

export interface FSRState {
  id: string;
  user_id: string;
  vocabulary_entry_id: string;
  status: string;
  ease: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  due_at: string | null;
  last_rating: number | null;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LearningDimension {
  user_id: string;
  vocabulary_entry_id: string;
  recognition: number;
  active_recall: number;
  article_knowledge: number;
  contextual_usage: number;
  updated_at: string;
}

export interface DailyStudyPlan {
  id: string;
  user_id: string;
  plan_date: string;
  new_word_target: number;
  reviews_due: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface DailyStudyActivity {
  id: string;
  user_id: string;
  activity_date: string;
  reviews_completed: number;
  new_words_introduced: number;
  correct_count: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

/** One scored (or in-flight) quiz. Questions hold the server-side truth. */
export interface QuizAttempt {
  id: string;
  user_id: string;
  quiz_type: "vocabulary" | "grammar";
  scope_level: string | null;
  book_id: string | null;
  chapter_id: string | null;
  status: "active" | "completed";
  question_count: number;
  correct_count: number;
  questions: unknown[];
  answers: Record<string, string>;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}


