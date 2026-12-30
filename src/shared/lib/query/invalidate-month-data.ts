import type { QueryClient, QueryKey } from '@tanstack/react-query';

export const CATEGORY_ANALYSIS_KEY: QueryKey = ['category-analysis'];

// Everything derived from a month's planned entries and transactions. Keys are
// matched by prefix, so every month (and every category) is covered.
const MONTH_DATA_QUERY_KEYS: QueryKey[] = [
  ['month-dashboard'],
  ['month-transactions'],
  ['category-details'],
  CATEGORY_ANALYSIS_KEY,
  ['planned-entries'],
  ['month-search'],
  ['month-snapshot'],
  ['annual-summary'],
  ['wallet'],
];

// Call after any change that moves money between months, categories or statuses,
// so the month tab, the category details and the reports never show stale data.
export async function invalidateMonthData(queryClient: QueryClient): Promise<void> {
  await Promise.all(
    MONTH_DATA_QUERY_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey }))
  );
}
