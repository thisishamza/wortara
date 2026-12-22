import { getUser } from "../../lib/auth/server";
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

  // The list loads its own data on the client (with filters and paging).
  return (
    <div className="container">
      <VocabularyList />
    </div>
  );
}
