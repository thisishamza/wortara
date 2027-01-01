// ============================================================================
// Wortara — vocabulary details panels
// ----------------------------------------------------------------------------
// Compact enrichment block rendered on the revealed study card and daily
// flashcard. Every section is optional; empty blocks do not render.
// Reference links (sources) are stored for editorial use but not shown.
// ============================================================================

import {
  NOUN_CASES,
  VERB_PERSONS,
  isDetailEmpty,
  type VocabularyDetailContent,
} from "../../lib/vocabulary/details-schema";
import {
  NOUN_CASE_LABELS,
  RELATION_LABELS,
  toRespelling,
} from "../../lib/vocabulary/details-display";

interface VocabularyDetailsPanelProps {
  detail?: VocabularyDetailContent | null;
  className?: string;
}

export function VocabularyDetailsPanel({
  detail,
  className,
}: VocabularyDetailsPanelProps) {
  if (!detail || isDetailEmpty(detail)) return null;

  const {
    whereYouSee,
    breakdown,
    memoryTrick,
    commonPairings,
    verbForms,
    nounForms,
    adjectiveForms,
    ipa,
    usageNote,
    relations,
  } = detail;

  const pronunciation = ipa ? toRespelling(ipa) : null;

  const hasForms = Boolean(verbForms || nounForms || adjectiveForms);
  const hasNotes = Boolean(
    whereYouSee ||
      breakdown.length > 0 ||
      memoryTrick ||
      commonPairings.length > 0 ||
      ipa ||
      usageNote ||
      relations.length > 0,
  );

  const classes = ["vdetail", className].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      {hasForms ? (
        <div className="vdetail-forms">
          {verbForms ? (
            <section className="vdetail-block vdetail-block-wide">
              <h3 className="vdetail-title">Verb forms</h3>
              <div className="vdetail-pill-row">
                <span className="vdetail-pill">
                  <span className="vdetail-pill-key">Past participle</span>
                  <span lang="de">{verbForms.participle}</span>
                </span>
                <span className="vdetail-pill">
                  <span className="vdetail-pill-key">Auxiliary</span>
                  <span lang="de">{verbForms.auxiliary}</span>
                </span>
                {verbForms.separablePrefix ? (
                  <span className="vdetail-pill">
                    <span className="vdetail-pill-key">Separable prefix</span>
                    <span lang="de">{verbForms.separablePrefix}</span>
                  </span>
                ) : null}
              </div>

              <div className="vdetail-table-wrap">
                <table className="vdetail-table">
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
                <p className="vdetail-note" lang="de">
                  Imperative:{" "}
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
                <div className="vdetail-subsection">
                  <span className="meta-key">Common pattern</span>
                  <ul className="vdetail-list">
                    {verbForms.government.map((item) => (
                      <li key={item.pattern}>
                        <span lang="de">{item.pattern}</span>
                        {item.example ? (
                          <span className="vdetail-muted"> — {item.example}</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}

          {nounForms ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Noun forms</h3>
              <div className="vdetail-pill-row">
                <span className="vdetail-pill">
                  <span className="vdetail-pill-key">Article</span>
                  <span lang="de">{nounForms.gender}</span>
                </span>
                <span className="vdetail-pill">
                  <span className="vdetail-pill-key">Plural</span>
                  <span lang="de">{nounForms.plural}</span>
                </span>
                {nounForms.weakNoun ? (
                  <span className="vdetail-pill">
                    <span className="vdetail-pill-key">Type</span>
                    <span>Weak noun</span>
                  </span>
                ) : null}
              </div>
              <div className="vdetail-table-wrap">
                <table className="vdetail-table">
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
              {nounForms.note ? <p className="vdetail-note">{nounForms.note}</p> : null}
            </section>
          ) : null}

          {adjectiveForms ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Adjective forms</h3>
              <div className="vdetail-table-wrap">
                <table className="vdetail-table">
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
                <p className="vdetail-note">{adjectiveForms.note}</p>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}

      {hasNotes ? (
        <div className="vdetail-notes">
          {whereYouSee ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Where you&apos;ll see this</h3>
              <p className="vdetail-text">{whereYouSee}</p>
            </section>
          ) : null}

          {breakdown.length > 0 ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Word breakdown</h3>
              <ul className="vdetail-list">
                {breakdown.map((item, index) => (
                  <li key={`${item.part}-${index}`}>
                    <span className="vdetail-term" lang="de">
                      {item.part}
                    </span>
                    <span className="vdetail-muted"> — {item.meaning}</span>
                    {item.note ? (
                      <span className="vdetail-note-block">{item.note}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {memoryTrick ? (
            <section className="vdetail-block vdetail-block-trick">
              <h3 className="vdetail-title">Memory trick</h3>
              <p className="vdetail-text vdetail-trick">{memoryTrick}</p>
            </section>
          ) : null}

          {commonPairings.length > 0 ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Common pairings</h3>
              <ul className="vdetail-list">
                {commonPairings.map((item, index) => (
                  <li key={`${item.phrase}-${index}`}>
                    <span className="vdetail-term" lang="de">
                      {item.phrase}
                    </span>
                    <span className="vdetail-muted"> — {item.translation}</span>
                    {item.example ? (
                      <span className="vdetail-note-block" lang="de">
                        {item.example}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {pronunciation ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Pronunciation</h3>
              <p className="vdetail-ipa">{pronunciation}</p>
            </section>
          ) : null}

          {usageNote ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Usage note</h3>
              <p className="vdetail-text">{usageNote}</p>
            </section>
          ) : null}

          {relations.length > 0 ? (
            <section className="vdetail-block">
              <h3 className="vdetail-title">Related words</h3>
              <ul className="vdetail-list">
                {relations.map((item, index) => (
                  <li key={`${item.type}-${item.lemma}-${index}`}>
                    <span className="vdetail-tag">{RELATION_LABELS[item.type]}</span>
                    <span className="vdetail-term" lang="de">
                      {item.lemma}
                    </span>
                    {item.note ? (
                      <span className="vdetail-note-block">{item.note}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
