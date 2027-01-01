import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "../../lib/auth/server";
import { getDashboardData } from "../../lib/learning/actions";
import { lastNDays } from "../../lib/dates/dates";

export const dynamic = "force-dynamic";

function formatDays(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

const fmt = (n: number): string => n.toLocaleString("en-GB");

export default async function DashboardPage() {
  const user = await getUser();

  if (!user) {
    return (
      <div className="container">
        <div className="rd-card stack">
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
        <div className="rd-card stack">
          <h1>Dashboard</h1>
          <div className="alert-error" role="alert">
            {result.error ?? "Could not load your dashboard."}
          </div>
        </div>
      </div>
    );
  }

  const { data } = result;
  if (!data.hasPreferences) {
    redirect("/onboarding");
  }
  const newToday = data.today?.newWordsIntroduced ?? 0;
  const goalNewTarget = data.goalNewTarget;
  const goalReviewTarget = data.goalReviewTarget;
  const goalDone = data.today?.goalCompleted ?? false;
  const reviewsLeft = data.dueReviews + data.forgotten;
  const newRemaining = goalDone
    ? 0
    : Math.min(Math.max(0, goalNewTarget - newToday), data.newAvailable);
  const hasWork = reviewsLeft + newRemaining > 0;
  const answered = (data.today?.correct ?? 0) + (data.today?.incorrect ?? 0);

  const activeDates = new Set(data.recentActivityDates);
  const week = lastNDays(7, data.timezone).map((d) => ({ ...d, active: activeDates.has(d.iso) }));
  const activeThisWeek = week.filter((d) => d.active).length;
  const hasStudied = data.totals.studied > 0;
  const masteredPercent = hasStudied
    ? Math.round((data.totals.mastered / data.totals.studied) * 100)
    : 0;

  const newInSession = data.activeSession?.newPlanned ?? newRemaining;
  const reviewDone = data.activeSession
    ? data.activeSession.answeredItems
    : (data.today?.reviewsCompleted ?? 0);
  const reviewTotal = data.activeSession
    ? Math.max(data.activeSession.totalItems, reviewDone, reviewsLeft)
    : Math.max(reviewDone + reviewsLeft, goalReviewTarget, 1);
  const reviewPercent = reviewTotal > 0 ? Math.min(100, Math.round((reviewDone / reviewTotal) * 100)) : 0;

  const sessionHeading = `Your next ${Math.max(data.dailyNewTarget, 1)} minutes in German.`;
  const sessionSub = `${plural(reviewsLeft, "review", "reviews")} due · ${plural(newInSession, "new word", "new words")} in this session`;

  return (
    <div className="container rd-dash">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Your German practice, at a glance.</p>
        </div>
        <Link className="btn btn-secondary" href="/settings">
          Settings
        </Link>
      </div>

      <div className="rd-dash-top">
        <section className="rd-card rd-card-mint" aria-labelledby="todays-session-heading">
          <div className="rd-session-top">
            <span className="rd-pill">Today&apos;s session</span>
            <span className="rd-meta">
              {data.currentCefrLevel} · {data.dailyNewTarget} new words/day
            </span>
          </div>
          <h2 id="todays-session-heading" className="rd-session-title">
            {sessionHeading}
          </h2>
          <p className="rd-session-sub">{sessionSub}</p>

          <div className="rd-session-cta">
            {data.activeSession ? (
              <>
                <Link className="rd-btn-teal" href={`/session/${data.activeSession.sessionId}`}>
                  Resume session →
                </Link>
                <span className="rd-session-status">Session in progress</span>
              </>
            ) : hasWork ? (
              <Link className="rd-btn-teal" href="/session">
                Start today&apos;s session →
              </Link>
            ) : (
              <Link className="rd-btn-teal" href="/study">
                Start a study run →
              </Link>
            )}
          </div>

          <div className="rd-session-divider" />

          <div className="rd-review-row">
            <span className="rd-review-label">Review progress</span>
            <span className="rd-review-count">
              {reviewDone} / {reviewTotal}
            </span>
          </div>
          <div
            className="rd-track"
            role="progressbar"
            aria-valuenow={reviewPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Review progress"
          >
            <div className="rd-track-fill" style={{ width: `${Math.max(reviewPercent, 2)}%` }} />
          </div>
          <p className="rd-review-today">
            Today: {plural(answered, "answer", "answers")} · {data.today?.correct ?? 0} correct ·{" "}
            {data.today?.incorrect ?? 0} missed
          </p>
        </section>

        <aside className="rd-card" aria-labelledby="streak-heading">
          <div className="rd-streak-head">
            <h2 id="streak-heading" className="rd-streak-title">
              Your streak
            </h2>
            <span className="rd-streak-pill">{formatDays(data.streak.current)}</span>
          </div>
          <p className="rd-streak-big">{formatDays(data.streak.current)}</p>
          <p className="rd-streak-sub">Practised on {activeThisWeek} of the last 7 days</p>
          <div className="rd-week" role="list" aria-label="Activity over the last 7 days">
            {week.map((d) => (
              <div
                key={d.iso}
                role="listitem"
                aria-label={`${d.weekday} ${d.day}: ${d.active ? "practised" : "no activity"}`}
                className={`rd-day${d.active ? " is-active" : ""}`}
              >
                <span className="rd-day-dot" aria-hidden="true" />
                <span className="rd-day-label" aria-hidden="true">
                  {d.isToday ? "Today" : d.weekday}
                </span>
              </div>
            ))}
          </div>
          {hasStudied ? (
            <p className="rd-streak-longest">Longest streak: {formatDays(data.streak.longest)}</p>
          ) : null}
        </aside>
      </div>

      <div className="rd-practice-grid">
        <section className="rd-card rd-practice-card" aria-labelledby="study-heading">
          <div className="rd-practice-head">
            <span className="rd-pill">Study</span>
            <h2 id="study-heading" className="rd-practice-title">
              Explore any vocabulary scope
            </h2>
          </div>
          <p className="rd-practice-desc">
            Flip through cards at your own pace and rate recall.
          </p>
          <Link className="btn btn-secondary rd-practice-btn" href="/study">
            Or study freely →
          </Link>
        </section>

        <section className="rd-card rd-practice-card" aria-labelledby="quiz-heading">
          <div className="rd-practice-head">
            <span className="rd-pill">Quiz</span>
            <h2 id="quiz-heading" className="rd-practice-title">
              Test your recall
            </h2>
          </div>
          <p className="rd-practice-desc">
            Practise meanings, articles, translations, and sentences.
          </p>
          <Link className="btn btn-secondary rd-practice-btn" href="/quiz">
            Test yourself →
          </Link>
        </section>
      </div>

      <section className="rd-card rd-vocab-card" aria-labelledby="vocab-heading">
        <div className="rd-vocab-head">
          <h2 id="vocab-heading" className="rd-vocab-title">
            Your vocabulary
          </h2>
          <Link className="rd-btn-outline" href="/vocabulary">
            Browse vocabulary →
          </Link>
        </div>

        <div className="rd-vocab-stats">
          <div className="rd-vocab-stat vocab-stat">
            <span className="rd-vocab-stat-label metric-label">Words introduced</span>
            <span className="rd-vocab-stat-value metric-value">{fmt(data.totals.studied)}</span>
          </div>
          <div className="rd-vocab-stat vocab-stat">
            <span className="rd-vocab-stat-label metric-label">Mastered</span>
            <span className="rd-vocab-stat-value metric-value">{fmt(data.totals.mastered)}</span>
          </div>
          <div className="rd-vocab-stat vocab-stat">
            <span className="rd-vocab-stat-label metric-label">Weak words</span>
            <span className="rd-vocab-stat-value metric-value">{fmt(data.totals.weak)}</span>
          </div>
        </div>

        <div className="rd-vocab-foot">
          <span>
            {fmt(data.totals.mastered)} of {fmt(data.totals.studied)} words mastered
          </span>
          <span>{masteredPercent}%</span>
        </div>
        <div
          className="rd-vocab-track"
          role="progressbar"
          aria-valuenow={masteredPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Share of introduced words mastered"
        >
          <div className="rd-vocab-track-fill" style={{ width: `${masteredPercent}%` }} />
        </div>
      </section>
    </div>
  );
}
