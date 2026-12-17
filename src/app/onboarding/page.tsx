import { redirect } from "next/navigation";
import { getUser } from "../../lib/auth/server";
import { getStudyPreferences } from "../../lib/learning/actions";
import { PreferencesForm } from "../../components/settings/preferences-form";

export const dynamic = "force-dynamic";

/** GET /onboarding — first-login setup for level, daily goal and timezone. */
export default async function OnboardingPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const result = await getStudyPreferences();

  if (!result.ok || !result.preferences) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Welcome to Wortara</h1>
          <div className="alert-error" role="alert">
            {result.error ?? "Could not load your preferences."}
          </div>
          <a className="btn btn-secondary" href="/dashboard">
            Back to dashboard
          </a>
        </div>
      </div>
    );
  }

  if (result.preferences.exists) {
    redirect("/dashboard");
  }

  return (
    <div className="container">
      <PreferencesForm mode="onboarding" initial={result.preferences} />
    </div>
  );
}
