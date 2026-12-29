import { describe, expect, it } from 'vitest';

import type { Sentence } from '@/features/category-analysis/analysis-view';
import type { AnalysedCategory, AnalysisMonth, CategoryAnalysis, TopEntry } from '@/features/category-analysis/contract';
import { formatAnalysis } from '@/features/category-analysis/format-analysis';
import { formatCurrencyCents } from '@/shared/lib/format-currency';

const PETS: AnalysedCategory = { id: 'cat-1', name: 'Pets', color: '#FF9500', impactType: 'EXPENSE' };
const TODAY = '2026-12';

const month = (key: string, settledCents: number, overrides: Partial<AnalysisMonth> = {}): AnalysisMonth => ({
  month: key,
  settledCents,
  pendingCents: 0,
  expenseCents: 100_000,
  incomeCents: 200_000,
  investmentCents: 0,
  ...overrides,
});
const entry = (overrides: Partial<TopEntry>): TopEntry => ({
  scope: 'month', title: 'Ração', amountCents: 1000, entryCount: 1, amountRank: 1, countRank: 1, ...overrides,
});
const analysis = (months: AnalysisMonth[], topEntries: TopEntry[] = [], selected = TODAY): CategoryAnalysis => ({
  month: selected, months, topEntries,
});
const text = (sentence: Sentence | undefined) => sentence?.map((segment) => segment.text).join('');

describe('formatAnalysis totals', () => {
  const months = [
    month('2025-12', 1000, { pendingCents: 10 }),
    month('2026-10', 2000, { pendingCents: 20 }),
    month('2026-11', 4000, { pendingCents: 40 }),
    month('2026-12', 8000, { pendingCents: 80 }),
  ];
  const at = (scope: 'total' | 'month' | 'year', selected: string) => {
    const view = formatAnalysis(analysis(months, [], selected), PETS, scope, TODAY);
    return [view.settled, view.pending?.value];
  };

  it('adds up to the selected month in Total, the month alone in Mês and the whole year in Ano', () => {
    expect(at('total', '2026-11')).toEqual([formatCurrencyCents(7000), formatCurrencyCents(70)]);
    expect(at('month', '2026-11')).toEqual([formatCurrencyCents(4000), undefined]);
    expect(at('year', '2026-11')).toEqual([formatCurrencyCents(14000), formatCurrencyCents(140)]);
  });

  it('uses the words of the entry type', () => {
    const view = formatAnalysis(analysis(months), { ...PETS, impactType: 'INCOME' }, 'total', TODAY);
    expect([view.settledLabel, view.pending?.label]).toEqual(['Total recebido', 'Saldo a receber']);
  });
});

describe('formatAnalysis trend', () => {
  const trend = (months: AnalysisMonth[], scope: 'total' | 'month' | 'year', selected = TODAY) =>
    formatAnalysis(analysis(months, [], selected), PETS, scope, TODAY).trend;

  it('compares the month with the average of the previous ones that have history', () => {
    const months = [month('2026-10', 1000), month('2026-11', 3000), month('2026-12', 1000)];
    expect(text(trend(months, 'month').sentence)).toBe('A despesa Pets caiu 50,00% se comparada à média dos últimos 2 meses');
  });

  it('counts a month of history without the category as zero', () => {
    const months = [month('2026-10', 2000), month('2026-11', 0), month('2026-12', 2000)];
    expect(text(trend(months, 'month').sentence)).toContain('cresceu 100,00%');
  });

  it('says so when there is nothing before to compare with', () => {
    expect(text(trend([month('2026-12', 1000)], 'month').sentence)).toBe(
      'A despesa Pets ainda não tem um período anterior para comparar'
    );
    expect(text(trend([], 'total').sentence)).toContain('ainda não tem');
  });

  it('compares the average of the last six months with the ones before', () => {
    const months = [month('2026-05', 1000), month('2026-06', 1000), ...['07', '08', '09', '10', '11', '12'].map((key) => month(`2026-${key}`, 1500))];
    expect(text(trend(months, 'total').sentence)).toBe(
      'A despesa Pets, na média dos últimos 6 meses, cresceu 50,00% se comparada aos 2 meses anteriores'
    );
  });

  it('compares a running year with the same months of the last one, and a past year as a whole', () => {
    const months = [month('2025-02', 1000), month('2025-11', 9000), month('2026-02', 2000)];
    const at = (currentMonth: string, selected: string) =>
      text(formatAnalysis(analysis(months, [], selected), PETS, 'year', currentMonth).trend.sentence);

    expect(at('2026-03', '2026-03')).toBe('A despesa Pets cresceu 100,00% se comparada ao mesmo período de 2025');
    expect(at('2027-03', '2026-02')).toBe('A despesa Pets caiu 80,00% se comparada a 2025');
    expect(at('2026-12', '2026-12')).toContain('se comparada ao ano passado');
  });

  it('draws six months, or the years with history up to four', () => {
    expect(trend([month('2026-12', 1000)], 'month').points.map((point) => point.label)).toEqual(['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']);
    expect(trend([month('2026-12', 1000)], 'year').points.map((point) => point.label)).toEqual(['2025', '2026']);
    expect(trend([month('2020-01', 1), month('2026-12', 1000)], 'year').points.map((point) => point.label)).toEqual(['2023', '2024', '2025', '2026']);
  });
});

describe('formatAnalysis share', () => {
  const share = (current: AnalysisMonth, category = PETS) => formatAnalysis(analysis([current]), category, 'month', TODAY).share;

  it('weighs an expense in the expenses and in the income', () => {
    const view = share(month(TODAY, 25_000));
    expect(view?.rings.map((ring) => [ring.label, ring.caption])).toEqual([['25,00%', 'das despesas'], ['12,50%', 'das receitas']]);
    expect(text(view?.sentence)).toBe('A despesa Pets representa 25,00% da sua despesa mensal');
  });

  it('has no percentage without income, and no rings without spending', () => {
    expect(share(month(TODAY, 25_000, { incomeCents: 0 }))?.rings[1]).toMatchObject({ percent: null, label: '—' });
    expect(share(month(TODAY, 0))).toBeNull();
  });

  it('weighs an income in the income first', () => {
    expect(share(month(TODAY, 100_000), { ...PETS, impactType: 'INCOME' })?.rings.map((ring) => ring.label)).toEqual(['50,00%', '100,00%']);
  });
});

describe('formatAnalysis ranking', () => {
  const ranking = (entries: TopEntry[], scope: 'month' | 'year') =>
    formatAnalysis(analysis([month(TODAY, 1000)], entries), PETS, scope, TODAY).ranking;
  const repeated = entry({ title: 'Café', amountCents: 400, entryCount: 4, amountRank: 2, countRank: 1 });

  it('ranks the month by how many times', () => {
    const view = ranking([entry({ countRank: 2 }), repeated], 'month');
    expect(text(view?.sentence)).toBe('Na categoria Pets, Café teve mais transações');
    expect(view?.bars.map((bar) => [bar.title, bar.value, bar.barPercent])).toEqual([['Café', '4 vezes', 100], ['Ração', '1 vez', 25]]);
  });

  it('ranks by amount in the other scopes and in a month where nothing repeats', () => {
    const view = ranking([entry({ scope: 'year' }), { ...repeated, scope: 'year' }], 'year');
    expect(text(view?.sentence)).toBe('Na categoria Pets seu maior gasto é com Ração');
    expect(view?.bars.map((bar) => bar.barPercent)).toEqual([100, 40]);
    expect(text(ranking([entry({})], 'month')?.sentence)).toContain('seu maior gasto');
  });

  it('is left out without entries', () => {
    expect(ranking([entry({ scope: 'year' })], 'month')).toBeNull();
  });
});
