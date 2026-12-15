import { getUser } from "../../lib/auth/server";
import { getProgressViewData } from "../../lib/learning/actions";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDays(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function formatReadableDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return dateFormatter.format(parsed);
}

export default async function ProgressPage() {
  const user = await getUser();

  if (!user) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Progress</h1>
          <p className="muted">Please log in to see your progress.</p>
          <a className="btn btn-primary" href="/login">
            Log in
          </a>
        </div>
      </div>
    );
  }

  const result = await getProgressViewData();

  if (!result.ok || !result.data) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Progress</h1>
          <div className="alert-error" role="alert">
            {result.error ?? "Could not load progress."}
          </div>
        </div>
      </div>
    );
  }

  const { streak, recentDays, masteryBreakdown } = result.data;

  const totalWords =
    masteryBreakdown.mastered +
    masteryBreakdown.learning +
    masteryBreakdown.weak +
    masteryBreakdown.notStarted;

  const pct = (count: number) =>
    totalWords > 0 ? Math.max(count > 0 ? 2 : 0, Math.round((count / totalWords) * 100)) : 0;

  const totalCorrect = recentDays.reduce((acc, d) => acc + d.correct, 0);
  const totalIncorrect = recentDays.reduce((acc, d) => acc + d.incorrect, 0);
  const totalAnswered = totalCorrect + totalIncorrect;
  const accuracyRate =
    totalAnswered > 0 ? `${Math.round((totalCorrect / totalAnswered) * 100)}%` : "—";

  const activeWords =
    masteryBreakdown.mastered + masteryBreakdown.learning + masteryBreakdown.weak;

  return (
    <div className="container stack" style={{ gap: 28 }}>
      <header className="editorial-header">
        <h1>Progress</h1>
        <p className="muted">
          Long-term retention breakdown and daily study consistency across the last 30 days.
        </p>
      </header>

      {/* Balanced 3-tile summary row */}
      <div className="progress-summary-grid">
        <div className="surface metric-tile">
          <span className="metric-label">Current streak</span>
          <span className="metric-value">{formatDays(streak.current)}</span>
          <span className="metric-meta">Longest streak: {formatDays(streak.longest)}</span>
        </div>

        <div className="surface metric-tile">
          <span className="metric-label">Words in rotation</span>
          <span className="metric-value">{activeWords}</span>
          <span className="metric-meta">
            {masteryBreakdown.mastered} mastered · {masteryBreakdown.learning} learning ·{" "}
            {masteryBreakdown.weak} weak
          </span>
        </div>

        <div className="surface metric-tile">
          <span className="metric-label">30-day accuracy</span>
          <span className="metric-value">{accuracyRate}</span>
          <span className="metric-meta">
            {totalAnswered > 0
              ? `${totalCorrect} of ${totalAnswered} answers correct`
              : "No answers logged yet"}
          </span>
        </div>
      </div>

      {/* Vocabulary distribution stacked bar + legend */}
{/* Vocabulary distribution */}
      <section className="surface stack" aria-labelledby="distribution-heading">
        <div className="row">
          <h2 id="distribution-heading">Vocabulary distribution</h2>
          <span className="muted" style={{ fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
            {totalWords.toLocaleString("en-GB")} total words
          </span>
        </div>

        <div className="dist-bar" role="img" aria-label="Vocabulary mastery distribution">
          {masteryBreakdown.mastered > 0 ? (
            <span
              className="dist-seg dist-seg--mastered"
              style={{ width: `${(masteryBreakdown.mastered / totalWords) * 100}%` }}
            />
          ) : null}
          {masteryBreakdown.learning > 0 ? (
            <span
              className="dist-seg dist-seg--learning"
              style={{ width: `${(masteryBreakdown.learning / totalWords) * 100}%` }}
            />
          ) : null}
          {masteryBreakdown.weak > 0 ? (
            <span
              className="dist-seg dist-seg--weak"
              style={{ width: `${(masteryBreakdown.weak / totalWords) * 100}%` }}
            />
          ) : null}
          {masteryBreakdown.notStarted > 0 ? (
            <span
              className="dist-seg dist-seg--new"
              style={{ width: `${(masteryBreakdown.notStarted / totalWords) * 100}%` }}
            />
          ) : null}
        </div>

        <div className="dist-breakdown-list">
          <div className="dist-breakdown-item">
            <div className="dist-breakdown-head">
              <span className="dist-dot dist-seg--mastered" aria-hidden="true" />
              <span className="dist-legend-label">Mastered</span>
            </div>
            <div className="dist-breakdown-figures">
              <strong>{masteryBreakdown.mastered.toLocaleString("en-GB")}</strong>
              <span className="muted">
                {totalWords > 0
                  ? `${((masteryBreakdown.mastered / totalWords) * 100).toFixed(1)}%`
                  : "0%"}
              </span>
            </div>
          </div>

          <div className="dist-breakdown-item">
            <div className="dist-breakdown-head">
              <span className="dist-dot dist-seg--learning" aria-hidden="true" />
              <span className="dist-legend-label">Learning</span>
            </div>
            <div className="dist-breakdown-figures">
              <strong>{masteryBreakdown.learning.toLocaleString("en-GB")}</strong>
              <span className="muted">
                {totalWords > 0
                  ? `${((masteryBreakdown.learning / totalWords) * 100).toFixed(1)}%`
                  : "0%"}
              </span>
            </div>
          </div>

          <div className="dist-breakdown-item">
            <div className="dist-breakdown-head">
              <span className="dist-dot dist-seg--weak" aria-hidden="true" />
              <span className="dist-legend-label">Weak words</span>
            </div>
            <div className="dist-breakdown-figures">
              <strong>{masteryBreakdown.weak.toLocaleString("en-GB")}</strong>
              <span className="muted">
                {totalWords > 0
                  ? `${((masteryBreakdown.weak / totalWords) * 100).toFixed(1)}%`
                  : "0%"}
              </span>
            </div>
          </div>

          <div className="dist-breakdown-item">
            <div className="dist-breakdown-head">
              <span className="dist-dot dist-seg--new" aria-hidden="true" />
              <span className="dist-legend-label">Not started</span>
            </div>
            <div className="dist-breakdown-figures">
              <strong>{masteryBreakdown.notStarted.toLocaleString("en-GB")}</strong>
              <span className="muted">
                {totalWords > 0
                  ? `${((masteryBreakdown.notStarted / totalWords) * 100).toFixed(1)}%`
                  : "0%"}
              </span>
            </div>
          </div>
        </div>
      </section>
      {/* Activity log */}
      <section className="surface stack" aria-labelledby="activity-heading">
        <div className="row">
          <h2 id="activity-heading">Last 30 days</h2>
          {recentDays.length > 0 ? (
            <span className="muted" style={{ fontSize: 13 }}>
              {recentDays.length} active {recentDays.length === 1 ? "day" : "days"}
            </span>
          ) : null}
        </div>

        {recentDays.length === 0 ? (
          <p className="muted">No study activity yet — complete a session to start your streak.</p>
        ) : (
          <ul className="activity-list">
            {recentDays.map((day) => {
              const dayTotal = day.correct + day.incorrect;
              const dayAcc =
                dayTotal > 0 ? `${Math.round((day.correct / dayTotal) * 100)}% accuracy` : null;

              return (
                <li key={day.date} className="activity-row">
                  <div className="activity-date-group">
                    <span className="activity-date">{formatReadableDate(day.date)}</span>
                    {day.goalCompleted ? (
                      <span className="badge badge-goal">Goal met</span>
                    ) : null}
                  </div>

                  <div className="activity-metrics">
                    <span>
                      <strong>{day.newWords}</strong> new
                    </span>
                    <span className="queue-sep" aria-hidden="true">·</span>
                    <span>
                      <strong>{day.reviews}</strong> reviews
                    </span>
                    {dayAcc ? (
                      <>
                        <span className="queue-sep" aria-hidden="true">·</span>
                        <span className="muted">{dayAcc}</span>
                      </>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}