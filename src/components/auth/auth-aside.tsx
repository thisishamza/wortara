// ============================================================================
// Wortara — auth brand panel (login / register / password reset).
// Unboxed editorial value proposition: floats directly on the page canvas.
// ============================================================================

const POINTS = [
  "Focused German study across nouns, articles, verbs, and everyday phrases.",
  "Spaced repetition that resurfaces tricky words before you forget them.",
  "Daily goals, streaks, and multi-dimension mastery from A1 to A2.",
];

const SAMPLE_WORDS = [
  { term: "der Bahnhof", note: "Masculine noun" },
  { term: "verstehen", note: "Verb" },
  { term: "die Erfahrung", note: "Feminine noun" },
];

export function AuthAside() {
  return (
    <div className="auth-editorial">
      <span className="badge auth-badge">A1–A2 German</span>
      <h2 className="auth-editorial-title">
        German vocabulary that stays with you.
      </h2>
      <p className="auth-editorial-copy">
        Build steady recall through structured sessions, gender awareness, and
        consistent daily practice.
      </p>

      <div className="auth-specimen-strip" aria-hidden="true">
        {SAMPLE_WORDS.map((item) => (
          <div key={item.term} className="auth-specimen-card">
            <b lang="de">{item.term}</b>
            <span>{item.note}</span>
          </div>
        ))}
      </div>

      <ul className="auth-feature-list">
        {POINTS.map((point) => (
          <li key={point} className="auth-feature-row">
            <span className="auth-feature-check" aria-hidden="true">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 13 4 4L19 7" />
              </svg>
            </span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}