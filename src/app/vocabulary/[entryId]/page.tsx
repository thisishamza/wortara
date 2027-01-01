import Link from "next/link";
import { getVocabularyEntry } from "../../../lib/vocabulary/actions";
import { VocabularyDetailView } from "../../../components/vocabulary/vocabulary-detail-view";

export default async function VocabularyDetailPage({
  params,
}: {
  params: Promise<{ entryId: string }>;
}) {
  const { entryId } = await params;
  const result = await getVocabularyEntry(entryId);

  if (!result.ok || !result.entry) {
    return (
      <div className="container">
        <div className="surface stack">
          <h1>Vocabulary entry</h1>
          <div className="alert-error" role="alert">
            {result.error ?? "Entry not found."}
          </div>
          <Link className="btn btn-secondary" href="/vocabulary">
            Back to vocabulary
          </Link>
        </div>
      </div>
    );
  }

  return (
    <VocabularyDetailView
      entry={result.entry}
      detail={result.detail}
      bookTitle={result.bookTitle}
      chapterTitle={result.chapterTitle}
    />
  );
}
