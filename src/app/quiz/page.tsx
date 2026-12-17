import { redirect } from "next/navigation";
import { getUser } from "../../lib/auth/server";
import { getPracticeCatalog } from "../../lib/practice/actions";
import { getStudyPreferences } from "../../lib/learning/actions";
import { listQuizAttempts, type QuizAttemptSummary } from "../../lib/quiz/actions";
import { QuizSetup } from "../../components/quiz/quiz-setup";

export const dynamic = "force-dynamic";

/**
 * GET /quiz — quiz setup (scope, length, formats) plus recent results.
 */
export default async function QuizPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const [catalogResult, attemptsResult, preferencesResult] = await Promise.all([
    getPracticeCatalog(),
    listQuizAttempts(8),
    getStudyPreferences(),
  ]);

  if (!catalogResult.ok || !catalogResult.catalog) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Vocabulary quiz</h1>
          <div className="alert-error" role="alert">
            {catalogResult.error ?? "Could not load your quiz options."}
          </div>
          <a className="btn btn-secondary" href="/dashboard">
            Back to dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="container practice-page">
      <QuizSetup
        catalog={catalogResult.catalog}
        defaultLevel={
          preferencesResult.ok ? preferencesResult.preferences?.currentCefrLevel : undefined
        }
      />
      <QuizHistory attempts={attemptsResult.attempts ?? []} />
    </div>
  );
}

function QuizHistory({ attempts }: { attempts: QuizAttemptSummary[] }) {
  if (attempts.length === 0) {
    return (
      <section className="surface stack" aria-labelledby="history-heading">
        <h2 id="history-heading">Recent quizzes</h2>
        <p className="muted">
          No quizzes yet — your scores will be listed here once you finish one.
        </p>
      </section>
    );
  }

  return (
    <section className="surface stack" aria-labelledby="history-heading">
      <h2 id="history-heading">Recent quizzes</h2>
      <ul className="activity-list">
        {attempts.map((attempt) => {
          const scope = [attempt.chapterTitle, attempt.bookTitle, attempt.level]
            .filter(Boolean)
            .join(" · ");
          const percent =
            attempt.total > 0 ? Math.round((attempt.correct / attempt.total) * 100) : 0;

          return (
            <li key={attempt.id} className="quiz-history-row">
              <span className="quiz-history-score">
                <strong>
                  {attempt.correct}/{attempt.total}
                </strong>
                <span className="muted">{percent}%</span>
              </span>
              <span className="quiz-history-scope">{scope || "All vocabulary"}</span>
              <time className="muted quiz-history-date" dateTime={attempt.createdAt}>
                {new Date(attempt.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </time>
            </li>
          );
        })}
      </ul>
    </section>
  );
}