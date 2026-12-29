import { skipToken, useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { ImpactType } from '@/shared/contracts/finance';
import { requireSupabase } from '@/shared/lib/supabase/require-supabase';
import { categoryDetailsSchema, type CategoryDetails } from '@/features/dashboard/contract';
import { fetchUncategorizedDetails } from '@/features/dashboard/fetch-uncategorized-details';
import { IMPORTED_DETAIL_COLUMNS, importedDetailFromRow } from '@/features/dashboard/imported-detail-row';
import { isShownByItsTransaction } from '@/features/dashboard/reconciled-entry';
import { UNCATEGORIZED_CATEGORY_ID } from '@/features/dashboard/uncategorized';

export const categoryDetailsKey = (month: string, categoryId: string, impactType: ImpactType) => [
  'category-details',
  month,
  categoryId,
  impactType,
];

async function fetchCategoryDetails(
  month: string,
  categoryId: string,
  impactType: ImpactType
): Promise<CategoryDetails> {
  if (categoryId === UNCATEGORIZED_CATEGORY_ID) {
    return fetchUncategorizedDetails(month);
  }
  const supabase = requireSupabase();

  const [categoryResult, plannedResult, transactionsResult] = await Promise.all([
    supabase.from('categories').select('code,name').eq('id', categoryId).single(),
    supabase
      .from('planned_entries')
      .select(
        'id,title,amount_cents,status,due_date,installment_index,installment_total,manually_confirmed_at,payment_method,tags,note,source_batch_id,template_id,created_at,reconciliation_matches(imported_transaction_id,status)'
      )
      .eq('month', month)
      .eq('category_id', categoryId)
      .eq('impact_type', impactType)
      .neq('status', 'CANCELLED')
      .order('created_at', { ascending: true }),
    supabase
      .from('imported_transactions')
      .select(IMPORTED_DETAIL_COLUMNS)
      .eq('competency_month', month)
      .eq('internal_category_id', categoryId)
      .eq('impact_type', impactType)
      .is('deleted_at', null)
      .eq('is_hidden_from_budget', false)
      .eq('is_internal_transfer', false)
      .order('posted_at', { ascending: false }),
  ]);

  if (categoryResult.error) {
    throw categoryResult.error;
  }
  if (plannedResult.error) {
    throw plannedResult.error;
  }
  if (transactionsResult.error) {
    throw transactionsResult.error;
  }

  const listedTransactionIds = new Set<string>((transactionsResult.data ?? []).map((row) => row.id));

  return categoryDetailsSchema.parse({
    month,
    categoryId,
    categoryCode: categoryResult.data.code,
    name: categoryResult.data.name,
    impactType,
    plannedEntries: (plannedResult.data ?? [])
      .filter((row) => !isShownByItsTransaction(row, listedTransactionIds))
      .map((row) => ({
      id: row.id,
      title: row.title,
      amountCents: row.amount_cents,
      status: row.status,
      dueDate: row.due_date,
      installmentIndex: row.installment_index,
      installmentTotal: row.installment_total,
      manuallyConfirmedAt: row.manually_confirmed_at,
      paymentMethod: row.payment_method,
      tags: row.tags ?? [],
      note: row.note,
      sourceBatchId: row.source_batch_id,
      templateId: row.template_id,
      createdAt: row.created_at,
    })),
    importedTransactions: (transactionsResult.data ?? []).map(importedDetailFromRow),
  });
}

export function useCategoryDetails(
  month: string,
  categoryId: string | null,
  impactType: ImpactType | null
): UseQueryResult<CategoryDetails, Error> {
  return useQuery({
    queryKey: categoryDetailsKey(month, categoryId ?? '', impactType ?? 'EXPENSE'),
    queryFn:
      categoryId !== null && impactType !== null
        ? () => fetchCategoryDetails(month, categoryId, impactType)
        : skipToken,
  });
}
