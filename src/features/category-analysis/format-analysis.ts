import { ANALYSIS_COPY } from '@/features/category-analysis/analysis-copy';
import { monthsInScope, sumMonths } from '@/features/category-analysis/analysis-periods';
import type { AnalysisView } from '@/features/category-analysis/analysis-view';
import type { AnalysedCategory, AnalysisScope, CategoryAnalysis } from '@/features/category-analysis/contract';
import { formatRanking } from '@/features/category-analysis/format-ranking';
import { formatShare } from '@/features/category-analysis/format-share';
import { formatTrend } from '@/features/category-analysis/format-trend';
import { formatCurrencyCents } from '@/shared/lib/format-currency';

export function formatAnalysis(
  analysis: CategoryAnalysis,
  category: AnalysedCategory,
  scope: AnalysisScope,
  currentMonth: string
): AnalysisView {
  const copy = ANALYSIS_COPY[category.impactType];
  const { months, month: selectedMonth } = analysis;
  const totals = sumMonths(monthsInScope(months, scope, selectedMonth));

  return {
    settledLabel: copy.settledTotal,
    settled: formatCurrencyCents(totals.settledCents),
    pending: scope === 'month' ? null : { label: copy.pendingTotal, value: formatCurrencyCents(totals.pendingCents) },
    trend: formatTrend({ category, months, selectedMonth, currentMonth }, scope),
    share: formatShare(category, totals, scope),
    ranking: formatRanking(category, analysis.topEntries, scope),
  };
}
