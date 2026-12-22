import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';

import { invalidateMonthData } from '@/shared/lib/query/invalidate-month-data';
import { requireSupabase } from '@/shared/lib/supabase/require-supabase';
import { saveCategoryRule } from '@/features/statements/save-category-rule';
import { isStatementBank } from '@/features/statements/statement-bank';
import type { UncategorizedTransaction } from '@/features/statements/uncategorized-transaction';

export type CategorizeTransactionInput = {
  transactionId: string;
  description: string;
  customTitle: string | null;
  categoryId: string;
  saveAsRule: boolean;
  // Replaces the stored tags, so an empty list clears them.
  tags: string[];
};

export const UNCATEGORIZED_TRANSACTIONS_ROOT_KEY = ['uncategorized-transactions'] as const;

export const uncategorizedTransactionsKey = (batchIds?: readonly string[]) => [
  ...UNCATEGORIZED_TRANSACTIONS_ROOT_KEY,
  batchIds ? [...batchIds].sort().join(',') : 'all',
];

async function listUncategorizedTransactions(batchIds?: readonly string[]): Promise<UncategorizedTransaction[]> {
  let query = requireSupabase()
    .from('imported_transactions')
    .select(
      'id,custom_title,description,amount_cents,direction,posted_at,competency_month,statement_source_bank,statement_installment_total,tags'
    )
    .is('internal_category_id', null)
    .is('deleted_at', null)
    .eq('is_hidden_from_budget', false)
    .order('posted_at', { ascending: false });

  if (batchIds) {
    query = query.in('statement_import_batch_id', [...batchIds]);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id as string,
    customTitle: row.custom_title as string | null,
    description: row.description as string,
    amountCents: row.amount_cents as number,
    direction: row.direction === 'CREDIT' ? 'CREDIT' : 'DEBIT',
    postedAt: row.posted_at as string,
    competencyMonth: row.competency_month as string,
    bank: isStatementBank(row.statement_source_bank) ? row.statement_source_bank : null,
    installmentTotal: row.statement_installment_total as number | null,
    tags: (row.tags as string[] | null) ?? [],
  }));
}

async function categorizeTransaction(input: CategorizeTransactionInput): Promise<void> {
  const { error } = await requireSupabase()
    .from('imported_transactions')
    .update({ internal_category_id: input.categoryId, custom_title: input.customTitle, tags: input.tags })
    .eq('id', input.transactionId);

  if (error) {
    throw error;
  }

  if (input.saveAsRule) {
    await saveCategoryRule({ description: input.description, categoryId: input.categoryId });
  }
}

// The items of the given imports that still need a category, or of every import without `batchIds`.
export function useUncategorizedTransactions(
  batchIds?: readonly string[]
): UseQueryResult<UncategorizedTransaction[], Error> {
  return useQuery({
    queryKey: uncategorizedTransactionsKey(batchIds),
    queryFn: () => listUncategorizedTransactions(batchIds),
  });
}

export function useCategorizeTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categorizeTransaction,
    onSuccess: async () => {
      await Promise.all([
        invalidateMonthData(queryClient),
        queryClient.invalidateQueries({ queryKey: UNCATEGORIZED_TRANSACTIONS_ROOT_KEY }),
      ]);
    },
  });
}
