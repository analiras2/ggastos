import { describe, expect, it } from 'vitest';

import { buildCategorizeList } from '@/features/statements/categorize-list';
import {
  recurrenceBlockOf,
  recurrenceStartMonth,
  resolveCustomTitle,
  transactionTitle,
  type UncategorizedTransaction,
} from '@/features/statements/uncategorized-transaction';

const transaction = (overrides: Partial<UncategorizedTransaction> = {}): UncategorizedTransaction => ({
  id: 'tx-1',
  customTitle: null,
  description: 'Mp *Petshop Modelo',
  amountCents: 15900,
  direction: 'DEBIT',
  postedAt: '2026-12-10T12:00:00.000Z',
  competencyMonth: '2026-12',
  bank: 'NUBANK',
  installmentTotal: null,
  tags: [],
  ...overrides,
});

describe('titles', () => {
  it('shows the user title and falls back to the bank description', () => {
    expect(transactionTitle(transaction())).toBe('Mp *Petshop Modelo');
    expect(transactionTitle(transaction({ customTitle: 'Ração' }))).toBe('Ração');
  });

  it('stores a title only when it says something new', () => {
    expect(resolveCustomTitle('  Ração ', 'Mp *Petshop Modelo')).toBe('Ração');
    expect(resolveCustomTitle('Mp *Petshop Modelo', 'Mp *Petshop Modelo')).toBeNull();
    expect(resolveCustomTitle('   ', 'Mp *Petshop Modelo')).toBeNull();
  });
});

describe('recurrence', () => {
  it('starts in the month after the statement item, across the year', () => {
    expect(recurrenceStartMonth(transaction(), '2026-12')).toBe('2027-01');
  });

  it('never starts in a past month when the statement is old', () => {
    expect(recurrenceStartMonth(transaction({ competencyMonth: '2026-02' }), '2026-12')).toBe('2026-12');
  });

  it('is blocked for installments and refunds', () => {
    expect(recurrenceBlockOf(transaction())).toBeNull();
    expect(recurrenceBlockOf(transaction({ installmentTotal: 1 }))).toBeNull();
    expect(recurrenceBlockOf(transaction({ installmentTotal: 6 }))).toBe('INSTALLMENT');
    expect(recurrenceBlockOf(transaction({ direction: 'CREDIT' }))).toBe('REFUND');
  });
});

describe('buildCategorizeList', () => {
  it('puts one heading before the items of each day', () => {
    const items = buildCategorizeList([
      transaction({ id: 'a' }),
      transaction({ id: 'b' }),
      transaction({ id: 'c', postedAt: '2026-12-08T12:00:00.000Z' }),
    ]);
    expect(items.map((item) => (item.kind === 'DATE' ? item.label : item.key))).toEqual([
      '10/12/2026', 'a', 'b', '08/12/2026', 'c',
    ]);
    expect(items.filter((item) => item.kind === 'DATE').map((item) => item.isFirst)).toEqual([true, false]);
  });

  it('is empty without transactions', () => {
    expect(buildCategorizeList([])).toEqual([]);
  });
});
