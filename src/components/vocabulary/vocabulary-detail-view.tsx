import Link from "next/link";
import type { VocabularyEntry } from "../../types/database";
import {
  NOUN_CASES,
  VERB_PERSONS,
  isDetailEmpty,
  type AdjectiveFormsDetail,
  type NounFormsDetail,
  type VerbFormsDetail,
  type VocabularyDetailContent,
} from "../../lib/vocabulary/details-schema";
import { NOUN_CASE_LABELS, formatIpa } from "../../lib/vocabulary/details-display";
import { AudioPlayButton } from "../ui/audio-play-button";
import { MasteryPanel } from "./mastery-panel";

interface VocabularyDetailViewProps {
  entry: VocabularyEntry;
  detail?: VocabularyDetailContent | null;
}

function WordFormsSection({
  nounForms,
  verbForms,
  adjectiveForms,
}: {
  nounForms: NounFormsDetail | null;
  verbForms: VerbFormsDetail | null;
  adjectiveForms: AdjectiveFormsDetail | null;
}) {
  return (
    <section className="guide-section" aria-labelledby="word-forms-heading">
      <h2 id="word-forms-heading" className="guide-title">
        Word forms
      </h2>

      {nounForms ? (
        <div className="detail-form-section">
          <div className="detail-table-wrap">
            <table className="detail-facts-table">
              <tbody>
                {NOUN_CASES.map((nounCase) => (
                  <tr key={nounCase}>
                    <th scope="row">{NOUN_CASE_LABELS[nounCase]}</th>
                    <td lang="de">{nounForms.cases[nounCase]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {nounForms.note ? <p className="detail-note-text">{nounForms.note}</p> : null}
        </div>
      ) : null}

      {verbForms ? (
        <div className="detail-form-section">
          <div className="detail-pills">
            <span className="detail-pill">
              <span className="detail-pill-key">Participle</span>
              <span lang="de">{verbForms.participle}</span>
            </span>
            <span className="detail-pill">
              <span className="detail-pill-key">Auxiliary</span>
              <span lang="de">{verbForms.auxiliary}</span>
            </span>
            {verbForms.separablePrefix ? (
              <span className="detail-pill">
                <span className="detail-pill-key">Separable prefix</span>
                <span lang="de">{verbForms.separablePrefix}</span>
              </span>
            ) : null}
          </div>

          <div className="detail-table-wrap">
            <table className="detail-verb-table">
              <thead>
                <tr>
                  <th scope="col">Person</th>
                  <th scope="col">Present</th>
                  <th scope="col">Simple past</th>
                  <th scope="col">Present perfect</th>
                </tr>
              </thead>
              <tbody>
                {VERB_PERSONS.map((person) => (
                  <tr key={person}>
                    <th scope="row">{person}</th>
                    <td lang="de">{verbForms.present[person]}</td>
                    <td lang="de">{verbForms.simplePast[person]}</td>
                    <td lang="de">{verbForms.presentPerfect[person]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {verbForms.imperative ? (
            <p className="detail-note-text" lang="de">
              <span className="detail-term">Imperative:</span>{" "}
              {[
                verbForms.imperative.singular,
                verbForms.imperative.plural,
                verbForms.imperative.polite,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}

          {verbForms.government && verbForms.government.length > 0 ? (
            <div className="detail-subsection">
              <span className="detail-sublabel">Common pattern</span>
              <ul className="detail-inline-list">
                {verbForms.government.map((item) => (
                  <li key={item.pattern}>
                    <span lang="de">{item.pattern}</span>
                    {item.example ? <span className="muted"> — {item.example}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {adjectiveForms ? (
        <div className="detail-form-section">
          <div className="detail-table-wrap">
            <table className="detail-facts-table">
              <tbody>
                <tr>
                  <th scope="row">Comparative</th>
                  <td lang="de">{adjectiveForms.comparative ?? "—"}</td>
                </tr>
                <tr>
                  <th scope="row">Superlative</th>
                  <td lang="de">{adjectiveForms.superlative ?? "—"}</td>
                </tr>
                {adjectiveForms.predicative ? (
                  <tr>
                    <th scope="row">Predicative</th>
                    <td lang="de">{adjectiveForms.predicative}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          {adjectiveForms.note ? <p className="detail-note-text">{adjectiveForms.note}</p> : null}
        </div>
      ) : null}
    </section>
  );
}

export function VocabularyDetailView({ entry, detail }: VocabularyDetailViewProps) {
  const nounForms = detail?.nounForms ?? null;
  const article = entry.article ?? nounForms?.gender ?? null;
  const plural = entry.plural ?? nounForms?.plural ?? null;
  const posLabel = entry.pos
    ? entry.pos.charAt(0).toUpperCase() + entry.pos.slice(1)
    : null;
  const tags = [posLabel, entry.level].filter(Boolean);
  const translationAddsValue = Boolean(
    entry.translation &&
      entry.translation.trim().toLowerCase() !== entry.meaning.trim().toLowerCase(),
  );

  const hasDetail = Boolean(detail && !isDetailEmpty(detail));
  const content = hasDetail ? detail : null;
  const ipa = content?.ipa ? formatIpa(content.ipa) : null;

  const hasForms = Boolean(
    content?.nounForms || content?.verbForms || content?.adjectiveForms,
  );
  const hasUsage = Boolean(content?.usageNote || content?.whereYouSee);
  const hasBreakdown = Boolean(content && content.breakdown.length > 0);
  const hasPairings = Boolean(content && content.commonPairings.length > 0);
  const hasRelations = Boolean(content && content.relations.length > 0);
  const hasMemoryTrick = Boolean(content?.memoryTrick);
  const hasLeftNotes = hasBreakdown || hasPairings;
  const hasRightNotes = hasMemoryTrick || hasRelations;
  const hasExample = Boolean(entry.example_sentence);
  const hasGuide =
    hasForms || hasUsage || hasLeftNotes || hasRightNotes || hasExample;

  const exampleCard = hasExample ? (
    <section className="guide-example" aria-labelledby="example-heading">
      <h2 id="example-heading" className="guide-title">
        Example
      </h2>
      <p className="detail-example-sentence" lang="de">
        {entry.example_sentence}
      </p>
      {entry.example_translation ? (
        <p className="detail-example-translation">{entry.example_translation}</p>
      ) : null}
    </section>
  ) : null;

  return (
    <div className="container">
      <div className="detail-page vocab-detail">
        <nav className="crumb" aria-label="Breadcrumb">
          <Link href="/vocabulary">← Back to Vocabulary</Link>
        </nav>

        <article className="vocab-hero" aria-label="Word details">
          {tags.length > 0 ? (
            <div className="detail-tags">
              <span className="badge detail-tag">{tags.join(" · ")}</span>
            </div>
          ) : null}

          <div className="vocab-hero-title">
            <h1 className="detail-lemma" lang="de">
              {article ? <span className="detail-article">{article}</span> : null}
              {entry.lemma}
            </h1>
            <AudioPlayButton
              src={entry.audio_url}
              fallbackText={article ? `${article} ${entry.lemma}` : entry.lemma}
              label={`Listen to ${article ? `${article} ` : ""}${entry.lemma}`}
              icon="play"
            />
          </div>

          {plural || ipa ? (
            <div className="vocab-hero-meta">
              {plural ? (
                <p className="vocab-hero-plural" lang="de">
                  Plural: {plural}
                </p>
              ) : null}
              {ipa ? (
                <p className="vocab-hero-ipa" lang="de" aria-label="Pronunciation">
                  {ipa}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="vocab-hero-meaning">
            <span className="meta-key">Meaning</span>
            <p className="word-meaning-primary">{entry.meaning}</p>
            {translationAddsValue ? (
              <p className="muted detail-translation">{entry.translation}</p>
            ) : null}
          </div>
        </article>

        {content && hasGuide ? (
          <div className="detail-guide">
            {hasForms || hasUsage ? (
              <div className="guide-cols">
                {hasForms ? (
                  <WordFormsSection
                    nounForms={content.nounForms}
                    verbForms={content.verbForms}
                    adjectiveForms={content.adjectiveForms}
                  />
                ) : null}

                {hasUsage ? (
                  <div className="guide-stack">
                    {content.usageNote ? (
                      <section className="guide-section">
                        <h2 className="guide-title">Usage note</h2>
                        <p className="detail-body-text">{content.usageNote}</p>
                      </section>
                    ) : null}
                    {content.whereYouSee ? (
                      <section className="guide-section">
                        <h2 className="guide-title">Where you&apos;ll see this</h2>
                        <p className="detail-body-text">{content.whereYouSee}</p>
                      </section>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            {exampleCard}

            {hasLeftNotes || hasRightNotes ? (
              <div className="guide-cols">
                {hasLeftNotes ? (
                  <div className="guide-stack">
                    {hasBreakdown ? (
                      <section className="guide-section">
                        <h2 className="guide-title">Word breakdown</h2>
                        <ul className="detail-breakdown-list">
                          {content.breakdown.map((item, index) => (
                            <li key={`${item.part}-${index}`}>
                              <span className="detail-term" lang="de">
                                {item.part}
                              </span>
                              <span className="muted"> — </span>
                              <span className="detail-meaning">{item.meaning}</span>
                              {item.note ? (
                                <p className="detail-note-text">{item.note}</p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}

                    {hasPairings ? (
                      <section className="guide-section">
                        <h2 className="guide-title">Common pairings</h2>
                        <ul className="detail-pairing-list">
                          {content.commonPairings.map((item, index) => (
                            <li key={`${item.phrase}-${index}`} className="detail-pairing-item">
                              <div className="detail-pairing-row">
                                <span className="detail-pairing-phrase" lang="de">
                                  {item.phrase}
                                </span>
                                <span className="detail-pairing-translation">
                                  {item.translation}
                                </span>
                              </div>
                              {item.example ? (
                                <p className="detail-pairing-example" lang="de">
                                  {item.example}
                                </p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                  </div>
                ) : null}

                {hasRightNotes ? (
                  <div className="guide-stack">
                    {hasMemoryTrick ? (
                      <section className="guide-section">
                        <h2 className="guide-title">Memory trick</h2>
                        <p className="detail-trick">{content.memoryTrick}</p>
                      </section>
                    ) : null}

                    {hasRelations ? (
                      <section className="guide-section">
                        <h2 className="guide-title">Related words</h2>
                        <ul className="detail-chip-list">
                          {content.relations.map((item, index) => (
                            <li key={`${item.type}-${item.lemma}-${index}`}>
                              <span
                                className="detail-chip"
                                lang="de"
                                title={item.note ?? undefined}
                              >
                                {item.lemma}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : exampleCard ? (
          <div className="detail-guide">{exampleCard}</div>
        ) : null}

        <MasteryPanel entryId={entry.id} />
      </div>
    </div>
  );
}
