import { skipToken, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { categoryAnalysisSchema, type AnalysedCategory, type CategoryAnalysis } from '@/features/category-analysis/contract';
import { CATEGORY_ANALYSIS_KEY } from '@/shared/lib/query/invalidate-month-data';
import { requireSupabase } from '@/shared/lib/supabase/require-supabase';

async function fetchCategoryAnalysis(category: AnalysedCategory, month: string): Promise<CategoryAnalysis> {
  const { data, error } = await requireSupabase().rpc('get_category_analysis', {
    p_category_id: category.id,
    p_impact_type: category.impactType,
    p_month: month,
  });

  if (error) {
    throw error;
  }

  return categoryAnalysisSchema.parse(data);
}

export function useCategoryAnalysis(category: AnalysedCategory | null, month: string): UseQueryResult<CategoryAnalysis, Error> {
  return useQuery({
    queryKey: [...CATEGORY_ANALYSIS_KEY, category?.id, category?.impactType, month],
    queryFn: category ? () => fetchCategoryAnalysis(category, month) : skipToken,
  });
}
