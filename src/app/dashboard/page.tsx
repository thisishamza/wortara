import Link from "next/link";
import { getUser } from "../../lib/auth/server";
import { getDashboardData } from "../../lib/learning/actions";

export const dynamic = "force-dynamic";

function formatDays(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function MetricTile({
  label,
  value,
  meta,
}: {
  label: string;
  value: string | number;
  meta: string;
}) {
  return (
    <div className="surface metric-tile">
      <span className="metric-label">{label}</span>
      <span className="metric-value">{value}</span>
      <span className="metric-meta">{meta}</span>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getUser();

  if (!user) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Dashboard</h1>
          <p className="muted">Please log in to see your learning dashboard.</p>
          <a className="btn btn-primary" href="/login">
            Log in
          </a>
        </div>
      </div>
    );
  }

  const result = await getDashboardData();

  if (!result.ok || !result.data) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Dashboard</h1>
          <div className="alert-error" role="alert">
            {result.error ?? "Could not load your dashboard."}
          </div>
        </div>
      </div>
    );
  }

  const { data } = result;
  const newToday = data.today?.newWordsIntroduced ?? 0;
  const goalPercent =
    data.dailyNewTarget > 0
      ? Math.min(100, Math.round((newToday / data.dailyNewTarget) * 100))
      : 0;

  return (
    <div className="container stack" style={{ gap: 28 }}>
      <header className="editorial-header">
        <h1>Dashboard</h1>
        <p className="muted">
          Daily spaced repetition for German vocabulary, gender, and recall.
        </p>
      </header>

      <div className="dash-bento">
        <section className="surface session-panel stack" aria-labelledby="todays-session-heading">
          <div className="row">
            <h2 id="todays-session-heading">Today&apos;s session</h2>

            {data.activeSession ? (
              <a className="btn btn-primary" href={`/session/${data.activeSession.sessionId}`}>
                Resume session
              </a>
            ) : (
              <StartSessionButton
                hasWork={data.dueReviews + data.forgotten + data.newAvailable > 0}
              />
            )}
          </div>

          {data.activeSession ? (
            <p className="muted">
              {data.activeSession.answeredItems} of {data.activeSession.totalItems} items answered ·{" "}
              {data.activeSession.reviewsPlanned} reviews · {data.activeSession.newPlanned} new words
            </p>
          ) : (
            <div className="queue-strip">
              <span className="queue-item">
                <strong>{data.dueReviews}</strong> reviews due
              </span>
              <span className="queue-sep" aria-hidden="true">·</span>
              <span className="queue-item">
                <strong>{data.forgotten}</strong> recovering
              </span>
              <span className="queue-sep" aria-hidden="true">·</span>
              <span className="queue-item">
                <strong>{data.newAvailable}</strong> new available
              </span>
            </div>
          )}

          {data.today ? (
            <div className="goal-panel stack" style={{ gap: 10 }}>
              <div className="row">
                <span className="goal-heading">
                  Daily new words: <strong>{newToday}</strong>{" "}
                  <span className="muted">/ {data.dailyNewTarget}</span>
                </span>
                <span className="muted goal-breakdown">
                  {data.today.reviewsCompleted} reviews · {data.today.correct} correct ·{" "}
                  {data.today.incorrect} missed
                </span>
              </div>

              <div
                className="progress-track"
                role="progressbar"
                aria-valuenow={goalPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily goal progress"
              >
                <div className="progress-fill" style={{ width: `${goalPercent}%` }} />
              </div>

              <p className="muted" style={{ fontSize: 13 }}>
                {data.today.goalCompleted
                  ? "Daily goal complete — your streak is intact."
                  : "Finish today's new word target to preserve your streak."}
              </p>
            </div>
          ) : (
            <p className="muted">
              No sessions completed today. Start when ready to log new words and reviews.
            </p>
          )}
        </section>

        <aside className="surface streak-panel stack" aria-label="Streak and workspace links">
          <h2>Consistency</h2>

          <div className="streak-pair">
            <div className="streak-cell">
              <span className="streak-figure">{formatDays(data.streak.current)}</span>
              <span className="muted streak-sub">Current streak</span>
            </div>
            <div className="streak-hairline" aria-hidden="true" />
            <div className="streak-cell">
              <span className="streak-figure">{formatDays(data.streak.longest)}</span>
              <span className="muted streak-sub">Longest streak</span>
            </div>
          </div>

          <div className="panel-actions">
            <Link className="btn btn-secondary" href="/vocabulary">
              Vocabulary
            </Link>
            <a className="btn btn-secondary" href="/progress">
              Progress
            </a>
          </div>
        </aside>
      </div>

      <div className="metrics-grid">
        <MetricTile
          label="Vocabulary studied"
          value={data.totals.studied}
          meta="Words introduced"
        />
        <MetricTile
          label="Mastered"
          value={data.totals.mastered}
          meta={
            data.totals.studied > 0
              ? `${Math.round((data.totals.mastered / data.totals.studied) * 100)}% mastery rate`
              : "Long-term retention"
          }
        />
        <MetricTile
          label="Weak words"
          value={data.totals.weak}
          meta={data.totals.weak > 0 ? "Needs extra repetition" : "None flagged"}
        />
        <MetricTile
          label="Reviews due"
          value={data.dueReviews}
          meta={data.dueReviews > 0 ? "Scheduled today" : "All caught up"}
        />
      </div>
    </div>
  );
}

function StartSessionButton({ hasWork }: { hasWork: boolean }) {
  if (!hasWork) {
    return <span className="muted" style={{ fontSize: 14 }}>Nothing due right now</span>;
  }
  return (
    <Link className="btn btn-primary" href="/session">
      Start session
    </Link>
  );
}