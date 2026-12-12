// ============================================================================
// Wortara — auth brand panel (login / register / password reset).
// Decorative support content: every element is text or aria-hidden SVG.
// ============================================================================

const POINTS = [
  {
    text: "Import any textbook CSV in one click — umlauts, commas and quotes handled.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 13 4 4L19 7" />
      </svg>
    ),
  },
  {
    text: "Spaced repetition that resurfaces weak words before you forget them.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 13 4 4L19 7" />
      </svg>
    ),
  },
  {
    text: "Track streaks, mastery and daily goals across A1 to B2.",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 13 4 4L19 7" />
      </svg>
    ),
  },
];

export function AuthAside() {
  return (
    <div className="auth-aside">
      <span className="badge badge-new">For A1 – B2 learners</span>
      <h2>German words that finally stick.</h2>
      <p className="muted" style={{ marginTop: 8 }}>
        Bring your own textbook, drill with spaced repetition, and watch your
        mastery grow a little every day.
      </p>
      <p style={{ marginTop: 16 }}>
        <span className="auth-word">der Bahnhof</span>
        <span className="auth-word">verstehen</span>
        <span className="auth-word">die Erfahrung</span>
      </p>
      <ul className="auth-points">
        {POINTS.map((point) => (
          <li key={point.text} className="auth-point">
            <span className="auth-point-icon" aria-hidden="true">
              {point.icon}
            </span>
            <span>{point.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
