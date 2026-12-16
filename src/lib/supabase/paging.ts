// ============================================================================
// Wortara — explicit PostgREST paging
// ----------------------------------------------------------------------------
// PostgREST caps every response at 1000 rows (db-max-rows) and does so
// silently. Any query that must see *every* row pages through explicitly —
// otherwise counts are computed from an arbitrary 1000-row slice.
// ============================================================================

export const ROW_PAGE_SIZE = 1000;

export interface PagedRows<T> {
  rows: T[];
  error?: string;
}

export async function fetchAllRows<T>(
  makeQuery: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<PagedRows<T>> {
  const rows: T[] = [];
  for (let from = 0; ; from += ROW_PAGE_SIZE) {
    const { data, error } = await makeQuery(from, from + ROW_PAGE_SIZE - 1);
    if (error) return { rows, error: error.message };
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < ROW_PAGE_SIZE) break;
  }
  return { rows };
}
