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
  TIMEZONE_OPTIONS,
  type StudyPreferences,
} from "../../lib/learning/preferences";
import { FilterSelect } from "../ui/filter-select";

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
  const timezoneChoices: string[] = (TIMEZONE_OPTIONS as readonly string[]).includes(timezone)
    ? [...TIMEZONE_OPTIONS]
    : [timezone, ...TIMEZONE_OPTIONS];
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

  if (mode === "onboarding") {
    return (
      <div className="wrap stack gap20" style={{ maxWidth: 920, margin: "0 auto" }}>
        <div className="page-head" style={{ marginBottom: 26 }}>
          <div>
            <span className="eyebrow">Welcome</span>
            <h1 style={{ marginTop: 8 }}>Welcome to Wortara</h1>
            <p>
              Tell us your level, your daily goal and your timezone to set up your study plan.
            </p>
          </div>
          <span className="badge badge-teal" style={{ marginTop: 8 }}>
            Quick setup
          </span>
        </div>

        {error ? (
          <div className="alert-error" role="alert">
            {error}
          </div>
        ) : null}

        <form className="stack" onSubmit={handleSubmit}>
          <section className="card stack gap16" aria-labelledby="level-heading">
            <h2 id="level-heading" className="h3">What is your level?</h2>
            <div className="row gap10" role="group" aria-label="Your level">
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

          <section className="card stack gap16" aria-labelledby="goal-heading">
            <h2 id="goal-heading" className="h3">How many new words per day?</h2>
            <div className="row gap10" role="group" aria-label="New words per day">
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

          <section className="card stack gap16" aria-labelledby="timezone-heading">
            <h2 id="timezone-heading" className="h3">Your timezone</h2>
            <div className="rd-region-field">
              <FilterSelect
                id="timezone"
                label="Timezone"
                value={timezone}
                onChange={setTimezone}
                options={timezoneChoices.map((zone) => ({ value: zone, label: zone }))}
              />
              <p className="hint">
                Used for &ldquo;today&rdquo;, your daily goal and your streak.
              </p>
            </div>
          </section>

          <div className="row between" style={{ marginTop: 24 }}>
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending ? "Saving…" : "Save and start learning"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="wrap rd-settings">
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Personalize your level, daily target, and timezone.</p>
        </div>
      </div>

      {error ? (
        <div className="alert-error" role="alert" style={{ marginBottom: 16 }}>
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="alert-success" role="status" style={{ marginBottom: 16 }}>
          {notice}
        </div>
      ) : null}

      <form onSubmit={handleSubmit}>
        <div className="rd-settings-grid">
          <section className="rd-card" aria-labelledby="level-heading">
            <span className="rd-card-kicker">Learning level</span>
            <h2 id="level-heading">What is your level?</h2>
            <p className="rd-settings-desc">
              Choose the course level used for your vocabulary sessions.
            </p>
            <div className="rd-settings-pills" role="group" aria-label="Your level">
              {CEFR_LEVEL_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="rd-settings-pill"
                  aria-pressed={level === option}
                  onClick={() => setLevel(option)}
                >
                  {option}
                  {level === option ? (
                    <span className="check" aria-hidden="true">✓</span>
                  ) : null}
                </button>
              ))}
            </div>
          </section>

          <section className="rd-card" aria-labelledby="goal-heading">
            <span className="rd-card-kicker">Daily target</span>
            <h2 id="goal-heading">New words per day</h2>
            <p className="rd-settings-desc">Choose a pace that fits your routine.</p>
            <div className="rd-settings-pills" role="group" aria-label="New words per day">
              {DAILY_GOAL_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="rd-settings-pill"
                  aria-pressed={goal === option}
                  onClick={() => setGoal(option)}
                >
                  {option}
                  {goal === option ? (
                    <span className="check" aria-hidden="true">✓</span>
                  ) : null}
                </button>
              ))}
            </div>
          </section>
        </div>

        <section className="rd-card rd-card-regional" aria-labelledby="timezone-heading">
          <span className="rd-card-kicker">Regional settings</span>
          <h2 id="timezone-heading">Your timezone</h2>
          <p className="rd-region-desc">
            Used to calculate &ldquo;today&rdquo;, your daily goal, and your streak.
          </p>
          <div className="field rd-region-field">
            <FilterSelect
              id="timezone"
              label="Timezone"
              value={timezone}
              onChange={setTimezone}
              options={timezoneChoices.map((zone) => ({ value: zone, label: zone }))}
            />
          </div>
        </section>

        <div className="rd-settings-foot">
          <span className="rd-settings-hint">Changes apply to future sessions.</span>
          <button type="submit" className="rd-save-btn" disabled={pending}>
            {pending ? "Saving…" : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
