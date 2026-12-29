import { ANALYSIS_COPY } from '@/features/category-analysis/analysis-copy';
import {
  firstMonthWithHistory,
  monthWindow,
  monthsInScope,
  settledIn,
  sumMonths,
  TREND_MONTHS,
  TREND_YEARS,
  yearOf,
} from '@/features/category-analysis/analysis-periods';
import type { Sentence, TrendPoint } from '@/features/category-analysis/analysis-view';
import type { AnalysedCategory, AnalysisMonth, AnalysisScope } from '@/features/category-analysis/contract';
import { countLabel } from '@/shared/lib/counts';
import { buildMonthKey, monthShortLabel, parseMonthKey } from '@/shared/lib/month';
import { formatPercent, PERCENT_FACTOR } from '@/shared/lib/percent';

const LAST_MONTH_INDEX = 11;

type TrendInput = { category: AnalysedCategory; months: AnalysisMonth[]; selectedMonth: string; currentMonth: string };

// "caiu 12,00%" against `before`; null when there is nothing to compare with.
function changeSegments(now: number, before: number): Sentence | null {
  if (before <= 0) {
    return null;
  }
  if (now === before) {
    return [{ text: ' ficou igual' }];
  }
  const percent = Math.abs((now - before) / before) * PERCENT_FACTOR;
  return [{ text: now > before ? ' cresceu ' : ' caiu ' }, { text: formatPercent(percent), isStrong: true }];
}

function sentence({ category }: TrendInput, change: Sentence | null, reference: Sentence): Sentence {
  const copy = ANALYSIS_COPY[category.impactType];
  const opening: Sentence = [{ text: `${copy.subject} ` }, { text: category.name, isStrong: true }];
  if (!change) {
    return [...opening, { text: ' ainda não tem um período anterior para comparar' }];
  }
  return [...opening, ...change, { text: ` se ${copy.compared} ` }, ...reference];
}

// The month against the average of the ones before it in the chart.
function monthSentence(input: TrendInput, history: string[]): Sentence {
  const previous = history.filter((key) => key !== input.selectedMonth);
  const average = previous.length > 0 ? settledIn(input.months, previous) / previous.length : 0;
  const change = changeSegments(settledIn(input.months, [input.selectedMonth]), average);
  const isSingle = previous.length === 1;
  return sentence(input, change, isSingle
    ? [{ text: 'ao mês anterior' }]
    : [{ text: 'à média dos últimos ' }, { text: countLabel(previous.length, 'mês', 'meses'), isStrong: true }]);
}

// The monthly average of the chart's months against the one of the months before them.
function totalSentence(input: TrendInput, history: string[], firstMonth: string | null): Sentence {
  const windowStart = monthWindow(input.selectedMonth, TREND_MONTHS)[0];
  const before = monthWindow(input.selectedMonth, TREND_MONTHS * 2).filter(
    (key) => key < windowStart && firstMonth !== null && key >= firstMonth
  );
  const averageOf = (keys: string[]) => (keys.length > 0 ? settledIn(input.months, keys) / keys.length : 0);
  const change = changeSegments(averageOf(history), averageOf(before));
  return sentence(input, change && [{ text: `, na média dos últimos ${TREND_MONTHS} meses,` }, ...change], [
    { text: before.length === 1 ? 'ao mês anterior' : 'aos ' },
    ...(before.length === 1 ? [] : [{ text: countLabel(before.length, 'mês', 'meses'), isStrong: true }, { text: ' anteriores' }]),
  ]);
}

// A year still running is compared with the same months of the year before.
function yearSentence(input: TrendInput): Sentence {
  const year = yearOf(input.selectedMonth);
  const current = parseMonthKey(input.currentMonth);
  const isRunning = year === current.year && current.monthIndex < LAST_MONTH_INDEX;
  const lastIndex = isRunning ? current.monthIndex : LAST_MONTH_INDEX;
  const settledUntil = (ofYear: number) =>
    settledIn(input.months, monthWindow(buildMonthKey(ofYear, lastIndex), lastIndex + 1));

  const reference = year === current.year ? 'ao ano passado' : `a ${year - 1}`;
  return sentence(input, changeSegments(settledUntil(year), settledUntil(year - 1)), [
    { text: isRunning ? `ao mesmo período de ${year - 1}` : reference },
  ]);
}

function yearPoints({ months, selectedMonth }: TrendInput, firstMonth: string | null): TrendPoint[] {
  const lastYear = yearOf(selectedMonth);
  const firstYear = Math.max(lastYear - TREND_YEARS + 1, firstMonth ? yearOf(firstMonth) : lastYear);
  // A line needs two points at least.
  const start = Math.min(firstYear, lastYear - 1);
  return Array.from({ length: lastYear - start + 1 }, (_, index) => {
    const label = String(start + index);
    return { key: label, label, cents: sumMonths(monthsInScope(months, 'year', `${label}-01`)).settledCents };
  });
}

export function formatTrend(input: TrendInput, scope: AnalysisScope): { sentence: Sentence; points: TrendPoint[] } {
  const firstMonth = firstMonthWithHistory(input.months);
  if (scope === 'year') {
    return { sentence: yearSentence(input), points: yearPoints(input, firstMonth) };
  }

  const keys = monthWindow(input.selectedMonth, TREND_MONTHS);
  const history = keys.filter((key) => firstMonth !== null && key >= firstMonth);
  return {
    sentence: scope === 'month' ? monthSentence(input, history) : totalSentence(input, history, firstMonth),
    points: keys.map((key) => ({ key, label: monthShortLabel(key), cents: settledIn(input.months, [key]) })),
  };
}
