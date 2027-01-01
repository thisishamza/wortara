import { redirect } from "next/navigation";
import { getUser } from "../../../lib/auth/server";
import { getPracticeCatalog, type PracticeCatalog } from "../../../lib/practice/actions";
import { getStudyWords, type StudyMode } from "../../../lib/study/actions";
import { StudyRunner } from "../../../components/study/study-runner";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(params: Record<string, string | string[] | undefined>, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/**
 * GET /study/run — resolves the scope, loads the cards server-side and hands
 * them to the player, so the first card is painted without a client fetch.
 */
export default async function StudyRunPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getUser();
  if (!user) redirect("/login");

  const params = await searchParams;

  const level = first(params, "level") || undefined;
  const bookId = first(params, "bookId") || undefined;
  const chapterId = first(params, "chapterId") || undefined;
  const entryId = first(params, "entryId") || undefined;
  const limit = entryId
    ? 1
    : Math.max(1, Math.min(100, Number(first(params, "limit")) || 10));
  const mode: StudyMode =
    !entryId && first(params, "mode") === "hard" ? "hard" : "all";

  const [wordsResult, catalogResult] = await Promise.all([
    getStudyWords({ entryId, level, bookId, chapterId, limit, mode }),
    getPracticeCatalog(),
  ]);

  // Restart links rebuild the same scope with a fresh card order.
  const scopeQuery = new URLSearchParams();
  if (entryId) scopeQuery.set("entryId", entryId);
  if (level) scopeQuery.set("level", level);
  if (bookId) scopeQuery.set("bookId", bookId);
  if (chapterId) scopeQuery.set("chapterId", chapterId);
  scopeQuery.set("limit", String(limit));
  scopeQuery.set("mode", mode);

  const scopeLabel = entryId
    ? "Single word practice"
    : buildScopeLabel(catalogResult.catalog ?? null, { level, bookId, chapterId });

  if (!wordsResult.ok || !wordsResult.result) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Study session</h1>
          <div className="alert-error" role="alert">
            {wordsResult.error ?? "Could not load words for this scope."}
          </div>
          <div className="btn-group">
            <a className="btn btn-primary" href="/study">
              Change settings
            </a>
            <a className="btn btn-secondary" href="/dashboard">
              Back to dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }

  const { words } = wordsResult.result;

  return (
    <div className="container">
      <StudyRunner
        words={words}
        scopeLabel={scopeLabel}
        mode={mode}
        scopeQuery={scopeQuery.toString()}
      />
    </div>
  );
}

function buildScopeLabel(
  catalog: PracticeCatalog | null,
  scope: { level?: string; bookId?: string; chapterId?: string },
): string {
  if (!catalog) return scope.level ?? "All vocabulary";

  const book = catalog.books.find((b) => b.id === scope.bookId);
  if (book && scope.chapterId) {
    const chapter = book.chapters.find((c) => c.id === scope.chapterId);
    if (chapter) {
      return `${chapter.number ? `${chapter.number}. ` : ""}${chapter.title} · ${book.title}`;
    }
  }
  if (book) return `${book.title}${book.level ? ` · ${book.level}` : ""}`;
  if (scope.level) return `Level ${scope.level}`;
  return "All vocabulary";
}
