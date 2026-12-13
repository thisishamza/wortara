import { redirect } from "next/navigation";
import { getUser } from "../../../lib/auth/server";
import { QuizRunner } from "../../../components/quiz/quiz-runner";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * GET /quiz/run?attempt=… — the quiz player. Questions are fetched
 * (sanitized) client-side so answering stays interactive; scoring happens on
 * submit, server-side.
 */
export default async function QuizRunPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const raw = params.attempt;
  const attemptId = Array.isArray(raw) ? raw[0] : raw;

  if (!attemptId) redirect("/quiz");

  return (
    <div className="container">
      <QuizRunner attemptId={attemptId} />
    </div>
  );
}
