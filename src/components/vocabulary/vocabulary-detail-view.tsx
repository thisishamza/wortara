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
import { NOUN_CASE_LABELS, toRespelling } from "../../lib/vocabulary/details-display";
import { AudioPlayButton } from "../ui/audio-play-button";
import { MasteryPanel } from "./mastery-panel";
import { VocabularyBackLink } from "./vocabulary-back-link";

interface VocabularyDetailViewProps {
  entry: VocabularyEntry;
  detail?: VocabularyDetailContent | null;
  bookTitle?: string | null;
  chapterTitle?: string | null;
}

function WordFormsContent({
  nounForms,
  verbForms,
  adjectiveForms,
}: {
  nounForms: NounFormsDetail | null;
  verbForms: VerbFormsDetail | null;
  adjectiveForms: AdjectiveFormsDetail | null;
}) {
  return (
    <>
      {nounForms ? (
        <div className="rd-vdetail-block">
          <div className="rd-vdetail-table-wrap">
            <table className="rd-vdetail-facts">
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
          {nounForms.note ? (
            <p className="rd-vdetail-note">{nounForms.note}</p>
          ) : null}
        </div>
      ) : null}

      {verbForms ? (
        <div className="rd-vdetail-block">
          <div className="rd-vdetail-pills">
            <span className="rd-vdetail-pill">
              <span className="rd-vdetail-pill-key">Participle</span>
              <span lang="de">{verbForms.participle}</span>
            </span>
            <span className="rd-vdetail-pill">
              <span className="rd-vdetail-pill-key">Auxiliary</span>
              <span lang="de">{verbForms.auxiliary}</span>
            </span>
            {verbForms.separablePrefix ? (
              <span className="rd-vdetail-pill">
                <span className="rd-vdetail-pill-key">Separable prefix</span>
                <span lang="de">{verbForms.separablePrefix}</span>
              </span>
            ) : null}
          </div>

          <div className="rd-vdetail-table-wrap">
            <table className="rd-vdetail-verbs">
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
            <p className="rd-vdetail-note" lang="de">
              <span className="rd-vdetail-term">Imperative:</span>{" "}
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
            <div className="rd-vdetail-block">
              <span className="rd-vdetail-sublabel">Common pattern</span>
              <ul className="rd-vdetail-inline-list">
                {verbForms.government.map((item) => (
                  <li key={item.pattern}>
                    <span lang="de">{item.pattern}</span>
                    {item.example ? (
                      <span className="rd-vdetail-muted"> — {item.example}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {adjectiveForms ? (
        <div className="rd-vdetail-block">
          <div className="rd-vdetail-table-wrap">
            <table className="rd-vdetail-facts">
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
          {adjectiveForms.note ? (
            <p className="rd-vdetail-note">{adjectiveForms.note}</p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

export function VocabularyDetailView({
  entry,
  detail,
  bookTitle,
  chapterTitle,
}: VocabularyDetailViewProps) {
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
  const pronunciation = content?.ipa ? toRespelling(content.ipa) : null;

  const hasForms = Boolean(
    content?.nounForms || content?.verbForms || content?.adjectiveForms,
  );
  const hasUsage = Boolean(content?.usageNote || content?.whereYouSee);
  const hasBreakdown = Boolean(content && content.breakdown.length > 0);
  const hasPairings = Boolean(content && content.commonPairings.length > 0);
  const hasRelations = Boolean(content && content.relations.length > 0);
  const hasMemoryTrick = Boolean(content?.memoryTrick);
  const hasExample = Boolean(entry.example_sentence);

  const hasLeft = hasForms || hasExample;
  const hasRight = hasUsage || hasBreakdown || hasPairings || hasRelations || hasMemoryTrick;
  const sourceLine = [bookTitle, chapterTitle].filter(Boolean).join(" · ");

  return (
    <div className="container rd-vdetail">
      <VocabularyBackLink />

      <article className="rd-card rd-vdetail-hero" aria-label="Word details">
        <div className="rd-vdetail-hero-top">
          {tags.length > 0 ? (
            <span className="rd-vdetail-tag">{tags.join(" · ")}</span>
          ) : (
            <span />
          )}
          <Link
            href={`/study/run?entryId=${encodeURIComponent(entry.id)}`}
            className="rd-btn-teal rd-vdetail-study"
          >
            Study this word <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="rd-vdetail-title-row">
          <h1 className="rd-vdetail-lemma" lang="de">
            {article ? <span className="rd-vdetail-article">{article}</span> : null}
            {entry.lemma}
          </h1>
          {entry.audio_url ? (
        <AudioPlayButton
          src={entry.audio_url}
          fallbackText={article ? `${article} ${entry.lemma}` : entry.lemma}
          label={`Listen to ${article ? `${article} ` : ""}${entry.lemma}`}
        />
      ) : null}
        </div>

        {plural || pronunciation || sourceLine ? (
          <div className="rd-vdetail-meta">
            {plural ? (
              <p className="rd-vdetail-plural" lang="de">
                Plural: {plural}
              </p>
            ) : null}
            {pronunciation ? (
              <p className="rd-vdetail-ipa" aria-label="Pronunciation">
                {pronunciation}
              </p>
            ) : null}
            {sourceLine ? (
              <p className="rd-vdetail-source">{sourceLine}</p>
            ) : null}
          </div>
        ) : null}

        <div className="rd-vdetail-meaning">
          <span className="rd-vdetail-label">Meaning</span>
          <p className="rd-vdetail-meaning-primary">{entry.meaning}</p>
          {translationAddsValue ? (
            <p className="rd-vdetail-translation">{entry.translation}</p>
          ) : null}
        </div>
      </article>

      {hasLeft || hasRight ? (
        <div className="rd-vdetail-grid">
          {hasLeft ? (
            <section className="rd-card rd-vdetail-card" aria-label="Word forms and example">
              {hasForms && content ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Word forms</h2>
                  <WordFormsContent
                    nounForms={content.nounForms}
                    verbForms={content.verbForms}
                    adjectiveForms={content.adjectiveForms}
                  />
                </div>
              ) : null}

              {hasExample ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Example</h2>
                  <p className="rd-vdetail-example" lang="de">
                    {entry.example_sentence}
                  </p>
                  {entry.example_translation ? (
                    <p className="rd-vdetail-example-translation">
                      {entry.example_translation}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </section>
          ) : null}

          {hasRight && content ? (
            <section className="rd-card rd-vdetail-card" aria-label="Usage notes">
              {content.usageNote ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Usage note</h2>
                  <p className="rd-vdetail-body">{content.usageNote}</p>
                </div>
              ) : null}

              {content.whereYouSee ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Where you&apos;ll see this</h2>
                  <p className="rd-vdetail-body">{content.whereYouSee}</p>
                </div>
              ) : null}

              {content.breakdown.length > 0 ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Word breakdown</h2>
                  <ul className="rd-vdetail-breakdown">
                    {content.breakdown.map((item, index) => (
                      <li key={`${item.part}-${index}`}>
                        <span className="rd-vdetail-term" lang="de">
                          {item.part}
                        </span>
                        <span className="rd-vdetail-muted"> — {item.meaning}</span>
                        {item.note ? (
                          <p className="rd-vdetail-note">{item.note}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {content.memoryTrick ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Memory trick</h2>
                  <p className="rd-vdetail-trick">{content.memoryTrick}</p>
                </div>
              ) : null}

              {content.commonPairings.length > 0 ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Common pairings</h2>
                  <ul className="rd-vdetail-pairings">
                    {content.commonPairings.map((item, index) => (
                      <li key={`${item.phrase}-${index}`}>
                        <span lang="de">{item.phrase}</span>
                        <span className="rd-vdetail-muted"> — {item.translation}</span>
                        {item.example ? (
                          <p className="rd-vdetail-pairing-example" lang="de">
                            {item.example}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {content.relations.length > 0 ? (
                <div className="rd-vdetail-section">
                  <h2 className="rd-vdetail-label">Related words</h2>
                  <ul className="rd-vdetail-chips">
                    {content.relations.map((item, index) => (
                      <li
                        key={`${item.type}-${item.lemma}-${index}`}
                        className="rd-vdetail-chip"
                        lang="de"
                        title={item.note ?? undefined}
                      >
                        {item.lemma}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}

      <MasteryPanel entryId={entry.id} />
    </div>
  );
}
