import Link from "next/link";
import { getUser } from "../../lib/auth/server";
import { getProgressViewData } from "../../lib/learning/actions";
import { lastNDays } from "../../lib/dates/dates";
import { StreakCalendar } from "../../components/progress/streak-calendar";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

function parseIso(isoDate: string): Date | null {
  const parsed = new Date(`${isoDate}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatReadableDate(isoDate: string): string {
  const parsed = parseIso(isoDate);
  return parsed ? dateFormatter.format(parsed) : isoDate;
}

function formatShortDate(isoDate: string): string {
  const parsed = parseIso(isoDate);
  return parsed ? shortDateFormatter.format(parsed) : isoDate;
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

function percent(part: number, whole: number, digits = 0): string {
  if (whole <= 0) return "0%";
  return `${((part / whole) * 100).toFixed(digits)}%`;
}

type Day = {
  date: string;
  newWords: number;
  reviews: number;
  correct: number;
  incorrect: number;
  goalCompleted: boolean;
};

function DayRow({ day }: { day: Day }) {
  const dayTotal = day.correct + day.incorrect;
  const dayAcc = dayTotal > 0 ? `${Math.round((day.correct / dayTotal) * 100)}% accuracy` : null;

  return (
    <li className="activity-row">
      <div className="activity-date-group">
        <span className="activity-date">{formatReadableDate(day.date)}</span>
        {day.goalCompleted ? <span className="badge badge-goal">Goal met</span> : null}
      </div>

      <div className="activity-metrics">
        <span>
          <strong>{day.newWords}</strong> new
        </span>
        <span className="queue-sep" aria-hidden="true">·</span>
        <span>
          <strong>{day.reviews}</strong> {day.reviews === 1 ? "review" : "reviews"}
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

  const { recentDays, masteryBreakdown, streak, calendarDays } = result.data;

  /* ---- 30-day totals ---- */
  const activeDays = recentDays.length;
  const goalDays = recentDays.filter((d) => d.goalCompleted).length;
  const totalNew = recentDays.reduce((acc, d) => acc + d.newWords, 0);
  const totalReviews = recentDays.reduce((acc, d) => acc + d.reviews, 0);
  const totalCorrect = recentDays.reduce((acc, d) => acc + d.correct, 0);
  const totalIncorrect = recentDays.reduce((acc, d) => acc + d.incorrect, 0);
  const totalAnswered = totalCorrect + totalIncorrect;
  const accuracyRate = totalAnswered > 0 ? percent(totalCorrect, totalAnswered) : "—";
  const reviewsPerActiveDay = activeDays > 0 ? Math.round(totalReviews / activeDays) : 0;

  /* ---- 30-day chart: zero-filled so gaps are visible ---- */
  const byDate = new Map(recentDays.map((d) => [d.date, d]));
  const days30 = lastNDays(30, result.data.timezone).map((d) => ({
    ...d,
    data: byDate.get(d.iso) ?? null,
  }));
  const chartMax = Math.max(1, ...days30.map((d) => (d.data?.newWords ?? 0) + (d.data?.reviews ?? 0)));

  /* ---- Streak calendar: last 53 weeks (371 days), Mon → Sun rows, GitHub style ---- */
  const weekdayIndex = (iso: string): number => {
    const jsDay = new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 = Sunday
    return (jsDay + 6) % 7; // 0 = Monday
  };
  const monthLabelsShort = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  type CalendarCell = {
    iso: string;
    dayNumber: number;
    active: boolean;
    goalCompleted: boolean;
    answers: number;
    newWords: number;
    reviews: number;
    isToday: boolean;
    level: 0 | 1 | 2 | 3 | 4;
  };
  const calendarCells: Array<CalendarCell | null> = [];
  const firstCalendarDay = calendarDays[0];
  if (firstCalendarDay) {
    for (let i = 0; i < weekdayIndex(firstCalendarDay.date); i++) calendarCells.push(null);
  }
  const lastCalendarDate = calendarDays[calendarDays.length - 1]?.date ?? "";
  for (const day of calendarDays) {
    const answers = day.correct + day.incorrect;
    const level: 0 | 1 | 2 | 3 | 4 =
      answers === 0 ? 0 : answers >= 40 ? 4 : answers >= 20 ? 3 : answers >= 10 ? 2 : 1;
    calendarCells.push({
      iso: day.date,
      dayNumber: Number(day.date.slice(8, 10)),
      active: answers > 0,
      goalCompleted: day.goalCompleted,
      answers,
      newWords: day.newWords,
      reviews: day.reviews,
      isToday: day.date === lastCalendarDate,
      level,
    });
  }
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  // Month labels: one above each week column that holds the 1st of a month.
  // The first column labels its first visible day. Labels that would sit too
  // close to the previous one are skipped, like GitHub does.
  const weekCount = calendarCells.length / 7;
  const monthLabels: Array<{ week: number; label: string }> = [];
  let lastLabelWeek = -10;
  for (let week = 0; week < weekCount; week++) {
    const days = calendarCells.slice(week * 7, week * 7 + 7);
    const first = days.find((d): d is CalendarCell => d !== null);
    if (!first) continue;
    const monthStart = days.find((d): d is CalendarCell => d !== null && d.dayNumber === 1);
    const marker = week === 0 ? first : monthStart;
    if (marker && week - lastLabelWeek >= 3) {
      const parsed = parseIso(marker.iso);
      monthLabels.push({
        week,
        label: parsed ? monthLabelsShort[parsed.getMonth()] : marker.iso.slice(5, 7),
      });
      lastLabelWeek = week;
    }
  }

  // Tooltip text and grid data for the calendar component.
  const calendarItems = calendarCells.map((cell) =>
    cell
      ? {
          iso: cell.iso,
          level: cell.level,
          goalCompleted: cell.goalCompleted,
          isToday: cell.isToday,
          dateLabel: formatReadableDate(cell.iso),
          detail: cell.active
            ? `${plural(cell.answers, "answer", "answers")} · ${cell.newWords} new · ${plural(cell.reviews, "review", "reviews")}${cell.goalCompleted ? " · Goal met" : ""}`
            : "No study",
        }
      : null,
  );
  const calendarAriaLabel = `Activity calendar for the last year. Current streak: ${plural(
    streak.current,
    "day",
    "days",
  )}. Longest streak: ${plural(streak.longest, "day", "days")}.`;

  /* ---- Vocabulary ---- */
  const introduced =
    masteryBreakdown.mastered + masteryBreakdown.learning + masteryBreakdown.weak;
  const totalWords = introduced + masteryBreakdown.notStarted;

  const stages = [
    { key: "mastered", label: "Mastered", count: masteryBreakdown.mastered },
    { key: "learning", label: "Learning", count: masteryBreakdown.learning },
    { key: "weak", label: "Weak", count: masteryBreakdown.weak },
  ] as const;

  const visibleDays = recentDays.slice(0, 7);
  const earlierDays = recentDays.slice(7);

  return (
    <div className="container stack" style={{ gap: 28 }}>
      <header className="editorial-header">
        <h1>Progress</h1>
        <p className="muted">
          How you&apos;ve been doing over the last 30 days, and where your vocabulary stands.
          For what to do today, see the <Link href="/dashboard">dashboard</Link>.
        </p>
      </header>

      {/* 30-day totals */}
      <div className="metrics-grid">
        <div className="surface metric-tile">
          <span className="metric-label">Active days</span>
          <span className="metric-value">{activeDays}</span>
          <span className="metric-meta">of the last 30 days</span>
        </div>
        <div className="surface metric-tile">
          <span className="metric-label">New words learned</span>
          <span className="metric-value">{totalNew.toLocaleString("en-GB")}</span>
          <span className="metric-meta">
            Daily goal met on {plural(goalDays, "day", "days")}
          </span>
        </div>
        <div className="surface metric-tile">
          <span className="metric-label">Reviews done</span>
          <span className="metric-value">{totalReviews.toLocaleString("en-GB")}</span>
          <span className="metric-meta">
            {activeDays > 0 ? `About ${reviewsPerActiveDay} per active day` : "No reviews yet"}
          </span>
        </div>
        <div className="surface metric-tile">
          <span className="metric-label">Accuracy</span>
          <span className="metric-value">{accuracyRate}</span>
          <span className="metric-meta">
            {totalAnswered > 0
              ? `${totalCorrect} of ${totalAnswered} answers correct`
              : "No answers logged yet"}
          </span>
        </div>
      </div>

      {/* Streak calendar */}
      <section className="surface stack" aria-labelledby="streak-calendar-heading">
        <div className="row">
          <h2 id="streak-calendar-heading" className="card-title">
            Streak calendar
          </h2>
          <span className="muted" style={{ fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
            Current streak: <strong>{plural(streak.current, "day", "days")}</strong> · Longest:{" "}
            <strong>{plural(streak.longest, "day", "days")}</strong>
          </span>
        </div>

        <p className="muted" style={{ fontSize: 14 }}>
          The last year. Each square is one day in your timezone; empty squares are days
          without study. A ring marks a day where you met the daily goal.
        </p>

        <StreakCalendar
          cells={calendarItems}
          monthLabels={monthLabels}
          ariaLabel={calendarAriaLabel}
        />

        <div className="cal-legend" aria-hidden="true">
          <span>Less</span>
          <span className="cal-cell cal-cell--l0" />
          <span className="cal-cell cal-cell--l1" />
          <span className="cal-cell cal-cell--l2" />
          <span className="cal-cell cal-cell--l3" />
          <span className="cal-cell cal-cell--l4" />
          <span>More</span>
          <span className="cal-legend-goal">
            <span className="cal-cell cal-cell--l1 is-goal" /> Goal met
          </span>
        </div>
      </section>

      {/* Daily activity chart */}
      <section className="surface stack" aria-labelledby="activity-chart-heading">
        <div className="row">
          <h2 id="activity-chart-heading" className="card-title">Daily activity</h2>
          <div className="chart-legend">
            <span className="chart-legend-item">
              <span className="chart-swatch chart-seg--new" aria-hidden="true" />
              New words
            </span>
            <span className="chart-legend-item">
              <span className="chart-swatch chart-seg--reviews" aria-hidden="true" />
              Reviews
            </span>
            <span className="chart-legend-item">
              <span className="chart-goal-dot" aria-hidden="true" />
              Goal met
            </span>
          </div>
        </div>

        {activeDays === 0 ? (
          <p className="muted">
            No study activity yet. Complete a session and your days will show up here.
          </p>
        ) : (
          <>
            <div
              className="activity-chart"
              role="img"
              aria-label={`Bar chart of new words and reviews per day over the last 30 days. ${plural(
                activeDays,
                "active day",
                "active days",
              )}, ${totalNew} new words and ${totalReviews} reviews in total.`}
            >
              {days30.map((d) => {
                const n = d.data?.newWords ?? 0;
                const r = d.data?.reviews ?? 0;
                return (
                  <div
                    key={d.iso}
                    className="chart-col"
                    title={
                      d.data
                        ? `${formatShortDate(d.iso)}: ${n} new, ${plural(r, "review", "reviews")}`
                        : `${formatShortDate(d.iso)}: no activity`
                    }
                  >
                    {d.data ? (
                      <div className="chart-stack">
                        {r > 0 ? (
                          <span
                            className="chart-seg chart-seg--reviews"
                            style={{ height: `${(r / chartMax) * 100}%` }}
                          />
                        ) : null}
                        {n > 0 ? (
                          <span
                            className="chart-seg chart-seg--new"
                            style={{ height: `${(n / chartMax) * 100}%` }}
                          />
                        ) : null}
                      </div>
                    ) : (
                      <div className="chart-stack">
                        <span className="chart-empty" />
                      </div>
                    )}
                    <span
                      className={d.data?.goalCompleted ? "chart-goal-dot" : "chart-goal-dot is-off"}
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>
            <div className="chart-axis" aria-hidden="true">
              <span>{formatShortDate(days30[0].iso)}</span>
              <span>{formatShortDate(days30[14].iso)}</span>
              <span>Today</span>
            </div>
          </>
        )}
      </section>

      {/* Vocabulary: coverage + stages */}
      <section className="surface stack" aria-labelledby="vocab-progress-heading">
        <div className="row">
          <h2 id="vocab-progress-heading" className="card-title">Vocabulary</h2>
          <span className="muted" style={{ fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
            {introduced.toLocaleString("en-GB")} of {totalWords.toLocaleString("en-GB")} words
            introduced ({percent(introduced, totalWords, 1)})
          </span>
        </div>

        <div
          className="dist-bar"
          role="img"
          aria-label={`${introduced} of ${totalWords} words introduced`}
        >
          {introduced > 0 ? (
            <span
              className="dist-seg dist-seg--mastered"
              style={{ width: `${Math.max(1, (introduced / Math.max(totalWords, 1)) * 100)}%` }}
            />
          ) : null}
        </div>

        <div className="stack" style={{ gap: 12 }}>
          <h3>How your {introduced.toLocaleString("en-GB")} introduced words stand</h3>

          {introduced === 0 ? (
            <p className="muted">Introduce some words in a session to see how well they stick.</p>
          ) : (
            <>
              <div
                className="dist-bar"
                role="img"
                aria-label="Introduced words by stage: mastered, learning and weak"
              >
                {stages.map((s) =>
                  s.count > 0 ? (
                    <span
                      key={s.key}
                      className={`dist-seg dist-seg--${s.key}`}
                      style={{ width: `${(s.count / introduced) * 100}%` }}
                    />
                  ) : null,
                )}
              </div>

              <div className="dist-breakdown-list dist-breakdown-list--three">
                {stages.map((s) => (
                  <div key={s.key} className="dist-breakdown-item">
                    <div className="dist-breakdown-head">
                      <span className={`dist-dot dist-seg--${s.key}`} aria-hidden="true" />
                      <span className="dist-legend-label">{s.label}</span>
                    </div>
                    <div className="dist-breakdown-figures">
                      <strong>{s.count.toLocaleString("en-GB")}</strong>
                      <span className="muted">{percent(s.count, introduced, 1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Daily log */}
      <section className="surface stack" aria-labelledby="activity-heading">
        <div className="row">
          <h2 id="activity-heading" className="card-title">Daily log</h2>
          {activeDays > 0 ? (
            <span className="muted" style={{ fontSize: 13 }}>
              {plural(activeDays, "active day", "active days")}
            </span>
          ) : null}
        </div>

        {activeDays === 0 ? (
          <p className="muted">No study activity yet. Complete a session to start your streak.</p>
        ) : (
          <>
            <ul className="activity-list">
              {visibleDays.map((day) => (
                <DayRow key={day.date} day={day} />
              ))}
            </ul>

            {earlierDays.length > 0 ? (
              <details className="log-more">
                <summary>Show {plural(earlierDays.length, "earlier day", "earlier days")}</summary>
                <ul className="activity-list" style={{ marginTop: 12 }}>
                  {earlierDays.map((day) => (
                    <DayRow key={day.date} day={day} />
                  ))}
                </ul>
              </details>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}