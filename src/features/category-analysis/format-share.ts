import { ANALYSIS_COPY } from '@/features/category-analysis/analysis-copy';
import type { PeriodTotals } from '@/features/category-analysis/analysis-periods';
import type { Sentence, ShareRing } from '@/features/category-analysis/analysis-view';
import type { AnalysedCategory, AnalysedImpactType, AnalysisScope } from '@/features/category-analysis/contract';
import { formatPercent, PERCENT_FACTOR } from '@/shared/lib/percent';

const NO_PERCENT_LABEL = '—';
const SCOPE_WORD: Record<AnalysisScope, string> = { total: 'geral', month: 'mensal', year: 'anual' };

type RingSource = { caption: string; totalOf: (totals: PeriodTotals) => number };

const OF_EXPENSES: RingSource = { caption: 'das despesas', totalOf: (totals) => totals.expenseCents };
const OF_INCOME: RingSource = { caption: 'das receitas', totalOf: (totals) => totals.incomeCents };
const OF_INVESTMENTS: RingSource = { caption: 'dos investimentos', totalOf: (totals) => totals.investmentCents };

// First the weight among entries of the same type; then how it relates to the other side of the month.
const RING_SOURCES: Record<AnalysedImpactType, RingSource[]> = {
  EXPENSE: [OF_EXPENSES, OF_INCOME],
  INCOME: [OF_INCOME, OF_EXPENSES],
  INVESTMENT: [OF_INVESTMENTS, OF_INCOME],
};

export function formatShare(
  category: AnalysedCategory,
  totals: PeriodTotals,
  scope: AnalysisScope
): { sentence: Sentence; rings: ShareRing[] } | null {
  if (totals.settledCents <= 0) {
    return null;
  }

  const rings = RING_SOURCES[category.impactType].map(({ caption, totalOf }) => {
    const wholeCents = totalOf(totals);
    const percent = wholeCents > 0 ? (totals.settledCents / wholeCents) * PERCENT_FACTOR : null;
    return { caption, percent, label: percent === null ? NO_PERCENT_LABEL : formatPercent(percent) };
  });
  const copy = ANALYSIS_COPY[category.impactType];

  return {
    rings,
    sentence: [
      { text: `${copy.subject} ` },
      { text: category.name, isStrong: true },
      { text: ' representa ' },
      { text: rings[0].label, isStrong: true },
      { text: ` ${copy.whole} ${SCOPE_WORD[scope]}` },
    ],
  };
}
