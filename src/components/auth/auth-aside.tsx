// ============================================================================
// Wortara — auth brand panel (login / register / password reset).
// Decorative support content: every element is text or aria-hidden SVG.
// ============================================================================

const POINTS = [
  {
    text: "Focused German study across nouns, articles, verbs, and everyday phrases.",
  },
  {
    text: "Spaced repetition that resurfaces tricky words before you forget them.",
  },
  {
    text: "Daily goals, streaks, and multi-dimension mastery from A1 to B2.",
  },
];

const SAMPLE_WORDS = [
  { term: "der Bahnhof", note: "Masculine noun" },
  { term: "verstehen", note: "Verb" },
  { term: "die Erfahrung", note: "Feminine noun" },
];

export function AuthAside() {
  return (
    <div className="auth-aside">
      <span className="badge badge-new">A1 – B2 German</span>
      <h2 className="auth-aside-title">German vocabulary that stays with you.</h2>
      <p className="muted auth-aside-copy">
        Build steady recall through structured sessions, gender awareness, and
        consistent daily practice.
      </p>

      <div className="auth-samples" aria-hidden="true">
        {SAMPLE_WORDS.map((item) => (
          <div key={item.term} className="auth-sample-card">
            <span className="auth-sample-word" lang="de">
              {item.term}
            </span>
            <span className="auth-sample-note">{item.note}</span>
          </div>
        ))}
      </div>

      <ul className="auth-points">
        {POINTS.map((point) => (
          <li key={point.text} className="auth-point">
            <span className="auth-point-icon" aria-hidden="true">
              <svg
                width="15"
                height="15"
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
            <span>{point.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
