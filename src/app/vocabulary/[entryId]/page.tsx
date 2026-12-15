import Link from "next/link";
import { getVocabularyEntry } from "../../../lib/vocabulary/actions";
import { MasteryPanel } from "../../../components/vocabulary/mastery-panel";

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

  const entry = result.entry;
  const bookTitle = result.bookTitle;
  const chapterTitle = result.chapterTitle;
  const posLabel = entry.pos
    ? entry.pos.charAt(0).toUpperCase() + entry.pos.slice(1)
    : null;
  const hasExample = Boolean(entry.example_sentence);
  const hasSource = Boolean(bookTitle || chapterTitle || entry.level);

  return (
    <div className="container detail-page">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link href="/vocabulary">← Vocabulary</Link>
      </nav>

      {/* Primary word & meaning card */}
      <article className="surface word-hero-card stack" aria-label="Word details">
        <div className="word-hero-top">
          <div className="detail-tags">
            {posLabel ? <span className="badge">{posLabel}</span> : null}
          </div>
        </div>

        <div className="word-title-group">
          <h1 className="detail-lemma" lang="de">
            {entry.article ? (
              <span className="detail-article">{entry.article}</span>
            ) : null}
            {entry.lemma}
          </h1>
          {entry.plural ? (
            <p className="muted detail-plural" lang="de">
              Plural: {entry.plural}
            </p>
          ) : null}
        </div>

        <div className="word-meaning-strip">
          <span className="meta-key">Meaning</span>
          <p className="word-meaning-primary">{entry.meaning}</p>
          {entry.translation &&
          entry.translation.trim().toLowerCase() !== entry.meaning.trim().toLowerCase() ? (
            <p className="muted detail-translation">{entry.translation}</p>
          ) : null}
        </div>
      </article>

      {/* Example + Source side-by-side when both exist */}
      {hasExample || hasSource ? (
        <div className={hasExample && hasSource ? "detail-two-col" : "stack"}>
          {hasExample ? (
            <section className="surface stack" aria-labelledby="example-heading">
              <h2 id="example-heading">Example</h2>
              <div className="stack" style={{ gap: 6 }}>
                <p className="example-quote" lang="de">
                  {entry.example_sentence}
                </p>
                {entry.example_translation ? (
                  <p className="muted">{entry.example_translation}</p>
                ) : null}
              </div>
            </section>
          ) : null}

          {hasSource ? (
            <section className="surface stack" aria-labelledby="details-heading">
              <h2 id="details-heading">Source &amp; Level</h2>
              <div className="meta-stack">
                {entry.level ? (
                  <div className="meta-item">
                    <span className="meta-key">CEFR Level</span>
                    <span className="meta-val">{entry.level}</span>
                  </div>
                ) : null}
                {bookTitle ? (
                  <div className="meta-item">
                    <span className="meta-key">Book</span>
                    <span className="meta-val">{bookTitle}</span>
                  </div>
                ) : null}
                {chapterTitle ? (
                  <div className="meta-item">
                    <span className="meta-key">Chapter</span>
                    <span className="meta-val">{chapterTitle}</span>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      <MasteryPanel entryId={entry.id} />
    </div>
  );
}