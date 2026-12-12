import { getUser } from "../../lib/auth/server";
import { listVocabularyEntries } from "../../lib/vocabulary/actions";
import { VocabularyList } from "../../components/vocabulary/vocabulary-list";

export default async function VocabularyPage() {
  const user = await getUser();

  if (!user) {
    return (
      <div className="container">
        <div className="card stack">
          <h1>Vocabulary</h1>
          <p className="muted">Please log in to view your vocabulary.</p>
          <a className="btn btn-primary" href="/login">
            Log in
          </a>
        </div>
      </div>
    );
  }

  // Warm the list server-side to keep initial render meaningful; client handles filters.
  const result = await listVocabularyEntries({ limit: 1 });

  if (result.error) {
    return (
      <div className="container">
        <div className="card stack">
          <h1>Vocabulary</h1>
          <div className="alert-error" role="alert">
            Could not load vocabulary: {result.error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <VocabularyList />
    </div>
  );
}
