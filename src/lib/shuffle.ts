// ============================================================================
// Wortara — shared random-order helper (Fisher–Yates)
// ============================================================================

/** Return a shuffled copy of the array; the input is never changed. */
export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
