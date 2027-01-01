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
    <li className="rd-log-row activity-row">
      <span className="rd-log-date">{formatReadableDate(day.date)}</span>
      <span className="rd-log-new">{day.newWords} new</span>
      <span className="rd-log-reviews">
        {day.reviews} {day.reviews === 1 ? "review" : "reviews"}
      </span>
      <span className="rd-log-acc-wrap">
        {dayAcc ? <span className="rd-log-acc">{dayAcc}</span> : null}
      </span>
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
  const chartDays = days30.filter((_, i) => i % 2 === 0);
  if (
    days30.length > 0 &&
    chartDays[chartDays.length - 1]?.iso !== days30[days30.length - 1]?.iso
  ) {
    chartDays.push(days30[days30.length - 1]);
  }
  const chartMax = Math.max(
    1,
    ...chartDays.map((d) =>
      Math.max(d.data?.newWords ?? 0, d.data?.reviews ?? 0),
    ),
  );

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
    <div className="container rd-progress">
      <div className="page-head">
        <div>
          <h1>Progress</h1>
          <p>Your activity and vocabulary development over the last 30 days.</p>
        </div>
      </div>

      {/* 30-day totals */}
      <div className="rd-stat-grid">
        <div className="rd-card rd-stat">
          <span className="rd-stat-label">Active days</span>
          <span className="rd-stat-value">{activeDays}</span>
          <span className="rd-stat-meta">Last 30 days</span>
        </div>
        <div className="rd-card rd-stat">
          <span className="rd-stat-label">New words learned</span>
          <span className="rd-stat-value">{totalNew.toLocaleString("en-GB")}</span>
          <span className="rd-stat-meta">
            Daily goal met on {plural(goalDays, "day", "days")}
          </span>
        </div>
        <div className="rd-card rd-stat">
          <span className="rd-stat-label">Reviews done</span>
          <span className="rd-stat-value">{totalReviews.toLocaleString("en-GB")}</span>
          <span className="rd-stat-meta">
            {activeDays > 0 ? `About ${reviewsPerActiveDay} per active day` : "No reviews yet"}
          </span>
        </div>
        <div className="rd-card rd-stat">
          <span className="rd-stat-label">Accuracy</span>
          <span className="rd-stat-value">{accuracyRate}</span>
          <span className="rd-stat-meta">
            {totalAnswered > 0
              ? `${totalCorrect} of ${totalAnswered} answers correct`
              : "No answers logged yet"}
          </span>
        </div>
      </div>

      {/* Streak calendar */}
      <section className="surface stack rd-streak-section" aria-labelledby="streak-calendar-heading">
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

      <div className="rd-progress-mid">
        {/* Daily activity chart */}
        <section className="rd-card rd-activity" aria-labelledby="activity-chart-heading">
          <div className="rd-card-head">
            <h2 id="activity-chart-heading" className="rd-section-title">
              Daily activity
            </h2>
            <div className="rd-chart-legend">
              <span>New words</span>
              <span aria-hidden="true">·</span>
              <span>Reviews</span>
              <span aria-hidden="true">·</span>
              <span>Goal met</span>
            </div>
          </div>

          {activeDays === 0 ? (
            <p className="rd-muted-note">
              No study activity yet. Complete a session and your days will show up here.
            </p>
          ) : (
            <>
              <div
                className="rd-chart"
                role="img"
                aria-label={`Bar chart of new words and reviews per day over the last 30 days. ${plural(
                  activeDays,
                  "active day",
                  "active days",
                )}, ${totalNew} new words and ${totalReviews} reviews in total.`}
              >
                {chartDays.map((d) => {
                  const n = d.data?.newWords ?? 0;
                  const r = d.data?.reviews ?? 0;
                  return (
                    <div
                      key={d.iso}
                      className="rd-chart-col"
                      title={
                        d.data
                          ? `${formatShortDate(d.iso)}: ${n} new, ${plural(r, "review", "reviews")}`
                          : `${formatShortDate(d.iso)}: no activity`
                      }
                    >
                      <span
                        className="rd-chart-bar rd-chart-bar--new"
                        style={{
                          height: `${Math.max(3, Math.round((n / chartMax) * 35))}px`,
                        }}
                      />
                      <span
                        className="rd-chart-bar rd-chart-bar--reviews"
                        style={{
                          height: `${Math.max(3, Math.round((r / chartMax) * 35))}px`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="rd-chart-axis" aria-hidden="true">
                <span>{formatShortDate(days30[0].iso)}</span>
                <span>{formatShortDate(days30[14].iso)}</span>
                <span>Today</span>
              </div>
            </>
          )}
        </section>

        {/* Vocabulary: coverage + stages */}
        <section className="rd-card rd-vocab-prog" aria-labelledby="vocab-progress-heading">
          <div className="rd-card-head">
            <h2 id="vocab-progress-heading" className="rd-section-title">
              Vocabulary
            </h2>
            <span className="rd-head-meta">
              {introduced.toLocaleString("en-GB")} / {totalWords.toLocaleString("en-GB")}{" "}
              introduced
            </span>
          </div>

          <div
            className="rd-vocab-bar"
            role="img"
            aria-label={`${introduced} of ${totalWords} words introduced`}
          >
            {introduced > 0 ? (
              <span
                className="rd-vocab-bar-fill"
                style={{
                  width: `${Math.max(1, (introduced / Math.max(totalWords, 1)) * 100)}%`,
                }}
              />
            ) : null}
          </div>

          <h3 className="rd-vocab-sub">How your introduced words stand</h3>

          {introduced === 0 ? (
            <p className="rd-muted-note">
              Introduce some words in a session to see how well they stick.
            </p>
          ) : (
            <div className="rd-stage-row">
              {stages.map((s) => (
                <div key={s.key} className={`rd-stage rd-stage--${s.key}`}>
                  <span className={`rd-stage-pill rd-stage-pill--${s.key}`}>{s.label}</span>
                  <strong className="rd-stage-count">{s.count.toLocaleString("en-GB")}</strong>
                  <span className="rd-stage-pct">{percent(s.count, introduced, 1)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Daily log */}
      <section className="rd-card rd-log" aria-labelledby="activity-heading">
        <div className="rd-log-head">
          <h2 id="activity-heading" className="rd-section-title">
            Daily log
          </h2>
          {activeDays > 0 ? (
            <span className="rd-head-meta">
              {plural(activeDays, "active day", "active days")}
            </span>
          ) : null}
        </div>

        {activeDays === 0 ? (
          <p className="rd-muted-note">
            No study activity yet. Complete a session to start your streak.
          </p>
        ) : (
          <>
            <ul className="rd-log-list activity-list">
              {visibleDays.map((day) => (
                <DayRow key={day.date} day={day} />
              ))}
            </ul>

            {earlierDays.length > 0 ? (
              <details className="log-more rd-log-more">
                <summary>Show {plural(earlierDays.length, "earlier day", "earlier days")}</summary>
                <ul className="rd-log-list activity-list" style={{ marginTop: 12 }}>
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
