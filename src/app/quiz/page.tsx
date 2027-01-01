import { redirect } from "next/navigation";
import { getUser } from "../../lib/auth/server";
import { getPracticeCatalog } from "../../lib/practice/actions";
import { getStudyPreferences } from "../../lib/learning/actions";
import { listQuizAttempts } from "../../lib/quiz/actions";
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
    <QuizSetup
      catalog={catalogResult.catalog}
      defaultLevel={
        preferencesResult.ok ? preferencesResult.preferences?.currentCefrLevel : undefined
      }
      attempts={attemptsResult.attempts ?? []}
    />
  );
}

