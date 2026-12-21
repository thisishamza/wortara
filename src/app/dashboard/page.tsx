import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "../../lib/auth/server";
import { getDashboardData, getProgressViewData } from "../../lib/learning/actions";
import { lastNDays } from "../../lib/dates/dates";

export const dynamic = "force-dynamic";

function formatDays(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

const fmt = (n: number): string => n.toLocaleString("en-GB");

/** Decorative der / die / das chips: the app's gender colour language. */
function ArticleChips() {
  return (
    <span className="article-chips" aria-hidden="true">
      {/* <span className="article-chip article-chip--der">der</span>
      <span className="article-chip article-chip--die">die</span>
      <span className="article-chip article-chip--das">das</span> */}
    </span>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5 9-10" />
    </svg>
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

  const [result, progress] = await Promise.all([
    getDashboardData(),
    getProgressViewData(),
  ]);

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
  if (!data.hasPreferences) {
    redirect("/onboarding");
  }
  const newToday = data.today?.newWordsIntroduced ?? 0;
  const goalNewTarget = data.goalNewTarget;
  const goalReviewTarget = data.goalReviewTarget;
  // One goal target everywhere: today's session plan, or the saved preference
  // on a study-only day. Review-only days progress by reviews.
  const goalPercent =
    goalNewTarget > 0
      ? Math.min(100, Math.round((newToday / goalNewTarget) * 100))
      : goalReviewTarget > 0
        ? Math.min(
            100,
            Math.round(((data.today?.reviewsCompleted ?? 0) / goalReviewTarget) * 100),
          )
        : data.today?.goalCompleted
          ? 100
          : 0;

  const goalDone = data.today?.goalCompleted ?? false;
  const newGoalReached = goalNewTarget > 0 && newToday >= goalNewTarget;
  const goalPanelComplete = goalDone;
  const reviewsLeft = data.dueReviews + data.forgotten;
  const newRemaining = goalDone
    ? 0
    : Math.min(Math.max(0, goalNewTarget - newToday), data.newAvailable);
  const hasWork = reviewsLeft + newRemaining > 0;

  // Answers are counted from correct + incorrect so the three figures always
  // add up (reviewsCompleted counts something different and made them clash).
  const answered = (data.today?.correct ?? 0) + (data.today?.incorrect ?? 0);

  let headline: string;
  let subline: string;
  if (reviewsLeft > 0) {
    headline = `${plural(reviewsLeft, "review", "reviews")} left`;
    subline = goalDone
      ? "Your new words are done. Finish the reviews to close out today."
      : newRemaining > 0
        ? `Plus ${plural(newRemaining, "new word", "new words")} to reach today's goal.`
        : "Finish them to close out today.";
    if (data.forgotten > 0) {
      subline += ` Includes ${data.forgotten} recovering.`;
    }
  } else if (newRemaining > 0) {
    headline = `${plural(newRemaining, "new word", "new words")} to go`;
    subline = "No reviews due. Learn today's new words to reach your goal.";
  } else {
    headline = "All caught up";
    subline = "Nothing due right now. Try a study run or a quiz to keep going.";
  }

  // Real per-day activity for the last 7 days (from the progress query).
  const activeDates = new Set(
    progress.ok && progress.data ? progress.data.recentDays.map((d) => d.date) : [],
  );
  const week = lastNDays(7, data.timezone).map((d) => ({ ...d, active: activeDates.has(d.iso) }));
  const activeThisWeek = week.filter((d) => d.active).length;
  const hasStudied = data.totals.studied > 0;
  const masteredPercent = hasStudied
    ? Math.round((data.totals.mastered / data.totals.studied) * 100)
    : 0;

  return (
    <div className="container stack" style={{ gap: 28 }}>
      <header className="editorial-header">
        <div className="row">
          <h1>Dashboard</h1>
          <Link className="btn btn-secondary" href="/settings">
            Settings
          </Link>
        </div>
        <p className="muted">
          {data.activeSession
            ? "You have a session in progress."
            : hasWork
              ? "Here's what is waiting for you today."
              : "You're all caught up for today."}
        </p>
        <p className="hint">
          Level {data.currentCefrLevel} · {data.dailyNewTarget} new words per day
        </p>
      </header>

      <div className="dash-bento">
        <section className="surface session-panel stack" aria-labelledby="todays-session-heading">
          <h2 id="todays-session-heading" className="card-title">
            Today&apos;s session
          </h2>

          {data.activeSession ? (
            <>
              <div className="stack" style={{ gap: 4 }}>
                <p className="hero-count">
                  Session progress: {data.activeSession.answeredItems} of {data.activeSession.totalItems}
                </p>
                <p className="muted">
                  {data.activeSession.reviewsPlanned} reviews ·{" "}
                  {data.activeSession.newPlanned} new words
                </p>
              </div>
              <div className="session-cta">
                <a className="btn btn-primary" href={`/session/${data.activeSession.sessionId}`}>
                  Resume session
                </a>
              </div>
            </>
          ) : data.todaySession?.status === "completed" ? (
            <>
              <div className="stack" style={{ gap: 4 }}>
                <p className="hero-count">
                  Today&apos;s session: {data.todaySession.answeredItems} of{" "}
                  {data.todaySession.totalItems} completed
                </p>
                <p className="muted">
                  {hasWork ? `${headline}. ${subline}` : "All caught up for today."}
                </p>
              </div>
              <div className="session-cta">
                {hasWork ? (
                  <Link className="btn btn-primary" href="/session">
                    Start another session
                  </Link>
                ) : (
                  <Link className="btn btn-secondary" href="/study">
                    Start a study run
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="stack" style={{ gap: 4 }}>
                <p className="hero-count">{headline}</p>
                <p className="muted">{subline}</p>
              </div>
              <div className="session-cta">
                {hasWork ? (
                  <Link className="btn btn-primary" href="/session">
                    Start today&apos;s session
                  </Link>
                ) : (
                  <Link className="btn btn-secondary" href="/study">
                    Start a study run
                  </Link>
                )}
              </div>
            </>
          )}

          {data.today ? (
            <div className={`goal-panel stack${goalPanelComplete ? " is-complete" : ""}`} style={{ gap: 10 }}>
              <div className="row">
                <span className="goal-heading">
                  {goalNewTarget <= 0 ? (
                    <>
                      Review day{" "}
                      <span className="muted">
                        {data.today.reviewsCompleted} of {goalReviewTarget} reviews done
                      </span>
                    </>
                  ) : newGoalReached ? (
                    <>
                      New-word goal reached{" "}
                      <span className="muted">
                        {newToday} done · goal {goalNewTarget}
                      </span>
                    </>
                  ) : (
                    <>
                      New words: <strong>{newToday}</strong>{" "}
                      <span className="muted">/ {goalNewTarget}</span>
                    </>
                  )}
                </span>
                <span className="muted goal-breakdown">
                  Today: {plural(answered, "answer", "answers")} · {data.today.correct} correct ·{" "}
                  {data.today.incorrect} missed
                </span>
              </div>

              <div
                className="progress-track"
                role="progressbar"
                aria-valuenow={goalPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily new words progress"
              >
                <div className="progress-fill" style={{ width: `${goalPercent}%` }} />
              </div>

              {goalPanelComplete ? (
                <p className="goal-done">
                  <CheckIcon /> Daily new-word goal complete. Well done.
                </p>
              ) : (
                <p className="muted" style={{ fontSize: 14 }}>
                  Finish today&apos;s new word target to complete your goal.
                </p>
              )}
            </div>
          ) : (
            <p className="muted">
              No sessions completed today. Start when ready to log new words and reviews.
            </p>
          )}
        </section>

        <aside className="surface streak-panel stack" aria-labelledby="streak-heading">
          <h2 id="streak-heading" className="card-title">
            Streak
          </h2>

          <div className="stack" style={{ gap: 4 }}>
            <p className="hero-count">{formatDays(data.streak.current)}</p>
            <p className="muted" style={{ fontSize: 14 }}>
              Practised on {activeThisWeek} of the last 7 days
            </p>
          </div>

          <div className="streak-week" role="list" aria-label="Activity over the last 7 days">
            {week.map((d) => (
              <div
                key={d.iso}
                role="listitem"
                aria-label={`${d.weekday} ${d.day}: ${d.active ? "practised" : "no activity"}`}
                className={`streak-day${d.active ? " is-active" : ""}${d.isToday ? " is-today" : ""}`}
              >
                <span className="streak-dot" aria-hidden="true" />
                <span className="streak-day-label" aria-hidden="true">
                  {d.isToday ? "Today" : d.weekday}
                </span>
              </div>
            ))}
          </div>

          {hasStudied ? (
            <p className="muted streak-sub">Longest streak: {formatDays(data.streak.longest)}</p>
          ) : null}
        </aside>
      </div>

      <div className="practice-grid">
        <section className="surface practice-card stack" style={{ gap: 10 }} aria-labelledby="study-heading">
          <div className="card-head">
            <h2 id="study-heading" className="card-title">
              Study
            </h2>
            <ArticleChips />
          </div>
          <p className="muted practice-desc">
            Flip through cards from any level, book or chapter and rate how well you recall each.
          </p>
          <Link className="btn btn-secondary" href="/study">
            Or study freely
          </Link>
        </section>

        <section className="surface practice-card stack" style={{ gap: 10 }} aria-labelledby="quiz-heading">
          <div className="card-head">
            <h2 id="quiz-heading" className="card-title">
              Quiz
            </h2>
            <ArticleChips />
          </div>
          <p className="muted practice-desc">
            Test recall in 5 to 20 questions. Quizzes don&apos;t change your review schedule.
          </p>
          <Link className="btn btn-secondary" href="/quiz">
            Test yourself
          </Link>
        </section>
      </div>

      <section className="surface stack" aria-labelledby="vocab-heading">
        <div className="row">
          <h2 id="vocab-heading" className="card-title">
            Your vocabulary
          </h2>
          <Link className="btn btn-ghost" href="/vocabulary">
            Browse vocabulary
          </Link>
        </div>

        <div className="vocab-summary">
          <div className="vocab-stat">
            <span className="metric-value">{fmt(data.totals.studied)}</span>
            <span className="metric-label">Words introduced</span>
          </div>
          <div className="vocab-stat">
            <span className="metric-value">{fmt(data.totals.mastered)}</span>
            <span className="metric-label">Mastered</span>
          </div>
          <div className="vocab-stat">
            <span className="metric-value">{fmt(data.totals.weak)}</span>
            <span className="metric-label">
              {data.totals.weak > 0 ? "Weak words" : "Weak words (none flagged)"}
            </span>
          </div>
        </div>

        {hasStudied ? (
          <div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={masteredPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Share of introduced words mastered"
            >
              <div className="progress-fill" style={{ width: `${masteredPercent}%` }} />
            </div>
            <p className="hint" style={{ marginTop: 8 }}>
              {fmt(data.totals.mastered)} of {fmt(data.totals.studied)} words mastered ({masteredPercent}%).
              A word counts as mastered after repeated correct recalls.
            </p>
          </div>
        ) : (
          <p className="hint">Start your first session to see mastery progress.</p>
        )}
      </section>
    </div>
  );
}