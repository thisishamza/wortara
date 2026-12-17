import { redirect } from "next/navigation";
import { getUser } from "../../lib/auth/server";
import { getPracticeCatalog } from "../../lib/practice/actions";
import { getStudyPreferences } from "../../lib/learning/actions";
import { StudySetup } from "../../components/study/study-setup";

export const dynamic = "force-dynamic";

/**
 * GET /study — study session setup: pick level / book / chapter, how many
 * cards, and whether to run the whole scope or only the hard words.
 */
export default async function StudyPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const [result, preferencesResult] = await Promise.all([
    getPracticeCatalog(),
    getStudyPreferences(),
  ]);

  if (!result.ok || !result.catalog) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Study session</h1>
          <div className="alert-error" role="alert">
            {result.error ?? "Could not load your study options."}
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
      <StudySetup
        catalog={result.catalog}
        defaultLevel={
          preferencesResult.ok ? preferencesResult.preferences?.currentCefrLevel : undefined
        }
      />
    </div>
  );
}
