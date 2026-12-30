import { ANALYSIS_COPY } from '@/features/category-analysis/analysis-copy';
import type { RankingBar, Sentence } from '@/features/category-analysis/analysis-view';
import type { AnalysedCategory, AnalysisScope, TopEntry } from '@/features/category-analysis/contract';
import { countLabel } from '@/shared/lib/counts';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { PERCENT_FACTOR } from '@/shared/lib/percent';

const MAX_BARS = 5;

function toBars(entries: TopEntry[], sizeOf: (entry: TopEntry) => number, valueOf: (entry: TopEntry) => string): RankingBar[] {
  const largest = sizeOf(entries[0]);
  return entries.map((entry) => ({
    title: entry.title,
    value: valueOf(entry),
    barPercent: (sizeOf(entry) / largest) * PERCENT_FACTOR,
  }));
}

// The month tells what repeats the most; when nothing repeats, and in the other scopes, what weighs the most.
export function formatRanking(
  category: AnalysedCategory,
  topEntries: TopEntry[],
  scope: AnalysisScope
): { sentence: Sentence; bars: RankingBar[] } | null {
  const entries = topEntries.filter((entry) => entry.scope === scope);
  if (entries.length === 0) {
    return null;
  }

  const opening: Sentence = [{ text: 'Na categoria ' }, { text: category.name, isStrong: true }];
  const isByCount = scope === 'month' && entries.some((entry) => entry.entryCount > 1);

  if (isByCount) {
    const byCount = entries.filter((entry) => entry.countRank <= MAX_BARS).sort((a, b) => a.countRank - b.countRank);
    return {
      sentence: [...opening, { text: ', ' }, { text: byCount[0].title, isStrong: true }, { text: ' teve mais transações' }],
      bars: toBars(byCount, (entry) => entry.entryCount, (entry) => countLabel(entry.entryCount, 'vez', 'vezes')),
    };
  }

  const byAmount = entries.filter((entry) => entry.amountRank <= MAX_BARS).sort((a, b) => a.amountRank - b.amountRank);
  return {
    sentence: [
      ...opening,
      { text: ` ${ANALYSIS_COPY[category.impactType].largestEntry} ` },
      { text: byAmount[0].title, isStrong: true },
    ],
    bars: toBars(byAmount, (entry) => entry.amountCents, (entry) => formatCurrencyCents(entry.amountCents)),
  };
}
