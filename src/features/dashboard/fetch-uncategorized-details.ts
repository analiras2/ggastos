import { UNCATEGORIZED_LABEL } from '@/shared/contracts/finance';
import { requireSupabase } from '@/shared/lib/supabase/require-supabase';
import { categoryDetailsSchema, type CategoryDetails } from '@/features/dashboard/contract';
import { IMPORTED_DETAIL_COLUMNS, importedDetailFromRow } from '@/features/dashboard/imported-detail-row';
import { UNCATEGORIZED_CATEGORY_ID } from '@/features/dashboard/uncategorized';

// The purchases of the month that still have no category, shaped like a category's details.
export async function fetchUncategorizedDetails(month: string): Promise<CategoryDetails> {
  const supabase = requireSupabase();

  const { data, error } = await supabase
    .from('imported_transactions')
    .select(IMPORTED_DETAIL_COLUMNS)
    .eq('competency_month', month)
    .is('internal_category_id', null)
    .is('deleted_at', null)
    .eq('is_hidden_from_budget', false)
    .eq('is_internal_transfer', false)
    .order('posted_at', { ascending: false });

  if (error) {
    throw error;
  }

  return categoryDetailsSchema.parse({
    month,
    categoryId: UNCATEGORIZED_CATEGORY_ID,
    categoryCode: 'uncategorized',
    name: UNCATEGORIZED_LABEL,
    impactType: 'EXPENSE',
    plannedEntries: [],
    importedTransactions: (data ?? []).map(importedDetailFromRow),
  });
}
