import { getUser } from "../../lib/auth/server";
import { VocabularyList } from "../../components/vocabulary/vocabulary-list";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(params: Record<string, string | string[] | undefined>, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function VocabularyPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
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

  const params = await searchParams;
  const offset = Math.max(0, Math.floor(Number(first(params, "offset")) || 0));

  // The list loads its own data on the client (with filters and paging).
  return (
    <div className="container rd-vocab">
      <div className="page-head">
        <div>
          <h1>Vocabulary</h1>
          <p>Search, filter, and open words in your course vocabulary.</p>
        </div>
      </div>
      <VocabularyList
        initialLevel={first(params, "level")}
        initialPos={first(params, "pos")}
        initialStatus={first(params, "status")}
        initialBookId={first(params, "bookId")}
        initialChapterId={first(params, "chapterId")}
        initialSearch={first(params, "search")}
        initialOffset={offset}
      />
    </div>
  );
}
