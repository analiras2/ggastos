import { skipToken, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { requireSupabase } from '@/shared/lib/supabase/require-supabase';
import { monthTransactionsSchema, type MonthTransactions } from '@/features/dashboard/contract';

export const monthTransactionsKey = (month: string) => ['month-transactions', month];

async function fetchMonthTransactions(month: string): Promise<MonthTransactions> {
  const { data, error } = await requireSupabase().rpc('get_month_transactions', { p_month: month });

  if (error) {
    throw error;
  }

  return monthTransactionsSchema.parse(data);
}

// The month's movements, by day. `enabled` waits for the dashboard query, which creates the
// month's recurring entries first.
export function useMonthTransactions(month: string, enabled: boolean): UseQueryResult<MonthTransactions, Error> {
  return useQuery({
    queryKey: monthTransactionsKey(month),
    queryFn: enabled ? () => fetchMonthTransactions(month) : skipToken,
  });
}
