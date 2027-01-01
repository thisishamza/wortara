import { redirect } from "next/navigation";
import { getUser } from "../../lib/auth/server";
import { startDailySession } from "../../lib/learning/actions";

/**
 * GET /session — start (or resume) today's daily session and redirect
 * into the player. Interruption-safe: an active session for today resumes.
 */
export default async function SessionEntryPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const result = await startDailySession();

  if (result.ok && result.sessionId) {
    redirect(`/session/${result.sessionId}`);
  }

  return (
    <div className="container">
      <div className="page-head" style={{ marginBottom: 4 }}>
        <div>
          <span className="eyebrow">Today&apos;s session</span>
          <h1 style={{ marginTop: 8 }}>Nothing to study</h1>
        </div>
        <span className="badge badge-teal" style={{ marginTop: 8 }}>
          No words available
        </span>
      </div>
      <div className="card stack">
        <div className="alert-info" role="status">{result.error ?? "No session could be started."}</div>
        <a className="btn btn-secondary" href="/dashboard">
          Back to dashboard
        </a>
      </div>
    </div>
  );
}
