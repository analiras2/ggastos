import { useMemo, useState } from 'react';

import type { AnalysedCategory, AnalysisScope } from '@/features/category-analysis/contract';
import { formatAnalysis } from '@/features/category-analysis/format-analysis';
import { useCategoryAnalysis } from '@/features/category-analysis/use-category-analysis';
import { currentMonthKey } from '@/shared/lib/month';
import type { SectionOption } from '@/shared/ui/navigation/section-switch';

const SCOPE_OPTIONS: SectionOption<AnalysisScope>[] = [
  { value: 'total', label: 'Total' },
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
];

export function useCategoryAnalysisViewModel(category: AnalysedCategory, monthKey: string) {
  const [scope, setScope] = useState<AnalysisScope>('total');
  const { data, isLoading, isError } = useCategoryAnalysis(category, monthKey);

  const view = useMemo(
    () => (data ? formatAnalysis(data, category, scope, currentMonthKey()) : null),
    [category, data, scope]
  );

  return { scope, scopeOptions: SCOPE_OPTIONS, setScope, view, isLoading, isError };
}
