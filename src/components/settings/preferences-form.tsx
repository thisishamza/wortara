"use client";

// ============================================================================
// Wortara — study preferences form (onboarding + settings)
// Picks CEFR level, daily new-word goal and timezone, then saves the choices
// to study_preferences through a server action.
// ============================================================================

import { useEffect, useState } from "react";
import { saveStudyPreferences } from "../../lib/learning/actions";
import {
  CEFR_LEVEL_OPTIONS,
  DAILY_GOAL_OPTIONS,
  type StudyPreferences,
} from "../../lib/learning/preferences";

interface PreferencesFormProps {
  mode: "onboarding" | "settings";
  initial: StudyPreferences;
}

export function PreferencesForm({ mode, initial }: PreferencesFormProps) {
  const [level, setLevel] = useState(
    mode === "settings" || initial.exists ? initial.currentCefrLevel : "",
  );
  const [goal, setGoal] = useState<number>(initial.dailyNewWordsTarget);
  const [timezone, setTimezone] = useState(initial.timezone);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Prefill the timezone from the browser for first-time onboarding.
  useEffect(() => {
    if (mode !== "onboarding" || initial.exists) return;
    try {
      const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (browserZone) setTimezone(browserZone);
    } catch {
      // Keep the server default when the browser cannot report a timezone.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);

    const result = await saveStudyPreferences({
      level,
      dailyNewWordsTarget: goal,
      timezone,
    });

    setPending(false);

    if (!result.ok) {
      setError(result.error ?? "Could not save your preferences.");
      return;
    }

    if (mode === "onboarding") {
      window.location.assign("/dashboard");
      return;
    }
    setNotice("Settings saved.");
  };

  return (
    <div className="stack practice-setup">
      <header className="editorial-header">
        <h1>{mode === "onboarding" ? "Welcome to Wortara" : "Settings"}</h1>
        <p className="muted">
          {mode === "onboarding"
            ? "Tell us your level, your daily goal and your timezone to set up your study plan."
            : "Change your level, daily new-word goal and timezone. You can update these at any time."}
        </p>
      </header>

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="alert-success" role="status">
          {notice}
        </div>
      ) : null}

      <form className="stack" onSubmit={handleSubmit}>
        <section className="surface stack" aria-labelledby="level-heading">
          <h2 id="level-heading">What is your level?</h2>
          <div className="chip-row" role="group" aria-label="Your level">
            {CEFR_LEVEL_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip ${level === option ? "is-selected" : ""}`}
                aria-pressed={level === option}
                onClick={() => setLevel(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </section>

        <section className="surface stack" aria-labelledby="goal-heading">
          <h2 id="goal-heading">How many new words per day?</h2>
          <div className="chip-row" role="group" aria-label="New words per day">
            {DAILY_GOAL_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip ${goal === option ? "is-selected" : ""}`}
                aria-pressed={goal === option}
                onClick={() => setGoal(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </section>

        <section className="surface stack" aria-labelledby="timezone-heading">
          <h2 id="timezone-heading">Your timezone</h2>
          <div className="field" style={{ marginBottom: 0 }}>
            <label className="label" htmlFor="timezone">
              Timezone
            </label>
            <input
              id="timezone"
              name="timezone"
              className="input"
              type="text"
              value={timezone}
              onChange={(event) => setTimezone(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              required
            />
            <p className="hint">
              Used for &ldquo;today&rdquo;, your daily goal and your streak. For example:
              Europe/Berlin.
            </p>
          </div>
        </section>

        <div className="setup-actions">
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending
              ? "Saving…"
              : mode === "onboarding"
                ? "Save and start learning"
                : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
