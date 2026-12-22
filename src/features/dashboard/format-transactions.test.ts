import { describe, expect, it, vi } from 'vitest';

import type { MonthTransaction } from '@/features/dashboard/contract';
import { dayLabel, groupTransactionsByDay, signedAmount } from '@/features/dashboard/format-transactions';

// The categories feature's index pulls in native UI, which cannot load in Node.
vi.mock('@/features/categories', () => ({
  resolveCategoryColor: (categoryId: string) => `color-of-${categoryId}`,
  resolveCategoryIcon: (_categoryId: string, fallbackIcon: string) => fallbackIcon,
}));

const TODAY = new Date(2026, 11, 14);
const CATEGORY_ID = '11111111-1111-4111-8111-111111111111';

function transaction(overrides: Partial<MonthTransaction>): MonthTransaction {
  return {
    id: '22222222-2222-4222-8222-222222222222',
    source: 'PLANNED',
    title: 'Carrefour',
    categoryId: CATEGORY_ID,
    categoryCode: 'mercado',
    categoryName: 'Mercado',
    impactType: 'EXPENSE',
    amountCents: 7421,
    date: '2026-12-14',
    isSettled: true,
    ...overrides,
  };
}

describe('dayLabel', () => {
  it('names today, yesterday and tomorrow', () => {
    expect(dayLabel('2026-12-14', TODAY)).toBe('Hoje');
    expect(dayLabel('2026-12-13', TODAY)).toBe('Ontem');
    expect(dayLabel('2026-12-15', TODAY)).toBe('Amanhã');
  });

  it('writes other days in full', () => {
    expect(dayLabel('2026-12-02', TODAY)).toBe('2 de dezembro');
  });
});

describe('signedAmount', () => {
  it('puts a minus on money going out and none on income', () => {
    expect(signedAmount(7421, 'out')).toMatch(/^-R\$\s?74,21$/);
    expect(signedAmount(100000, 'in')).toMatch(/^R\$\s?1\.000,00$/);
  });

  it('shows a refund as a plus', () => {
    expect(signedAmount(-500, 'out')).toMatch(/^\+R\$\s?5,00$/);
  });
});

describe('groupTransactionsByDay', () => {
  it('groups by day in the given order and leaves undated ones last', () => {
    const groups = groupTransactionsByDay(
      [
        transaction({ id: 'a', date: null }),
        transaction({ id: 'b', date: '2026-12-14' }),
        transaction({ id: 'c', date: '2026-12-13' }),
        transaction({ id: 'd', date: '2026-12-14' }),
      ],
      TODAY
    );

    expect(groups.map((group) => group.label)).toEqual(['Hoje', 'Ontem', 'Sem data']);
    expect(groups[0].rows.map((row) => row.id)).toEqual(['b', 'd']);
  });

  it('labels the status by type and settlement', () => {
    const [group] = groupTransactionsByDay(
      [
        transaction({ id: 'paid' }),
        transaction({ id: 'received', impactType: 'INCOME' }),
        transaction({ id: 'pending', isSettled: false }),
      ],
      TODAY
    );

    expect(group.rows.map((row) => row.statusLabel)).toEqual(['Valor pago', 'Valor recebido', 'Valor pendente']);
    expect(group.rows[1].tone).toBe('in');
  });

  it('shows an item with no category as "Sem categoria"', () => {
    const [group] = groupTransactionsByDay(
      [transaction({ categoryId: null, categoryCode: null, categoryName: null })],
      TODAY
    );

    expect(group.rows[0].categoryLabel).toBe('Sem categoria');
    expect(group.rows[0].icon).toBe('circle');
  });
});
