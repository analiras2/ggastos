import { describe, expect, it, vi } from 'vitest';

import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { formatCategoryDetails } from '@/features/dashboard/format-category-details';
import { UNCATEGORIZED_CATEGORY_ID } from '@/features/dashboard/uncategorized';
import type { CategoryDetails } from '@/features/dashboard/contract';

// The planned-entries index pulls in native UI, which cannot load in Node; the form's editable
// entry is only checked for presence here.
vi.mock('@/features/planned-entries', () => ({
  buildEditablePlannedEntry: (input: { id: string }) => ({ id: input.id }),
}));

type PlannedEntry = CategoryDetails['plannedEntries'][number];
type ImportedTransaction = CategoryDetails['importedTransactions'][number];

const plannedEntry = (overrides: Partial<PlannedEntry>): PlannedEntry => ({
  id: 'entry-1',
  title: 'Aluguel',
  amountCents: 150000,
  status: 'PLANNED',
  dueDate: '2026-11-05',
  installmentIndex: null,
  installmentTotal: null,
  manuallyConfirmedAt: null,
  paymentMethod: null,
  tags: [],
  note: null,
  sourceBatchId: null,
  templateId: null,
  createdAt: '2026-11-01T12:00:00Z',
  ...overrides,
});

const transaction = (overrides: Partial<ImportedTransaction>): ImportedTransaction => ({
  id: 'tx-1',
  customTitle: null,
  description: 'PAG*MERCADO',
  amountCents: 2500,
  isInvoiceOpen: false,
  postedAt: '2026-11-03T00:00:00.000Z',
  createdAt: '2026-11-04T12:00:00Z',
  merchantName: null,
  paymentMethod: null,
  tags: [],
  note: null,
  descriptionRaw: null,
  installmentIndex: null,
  installmentTotal: null,
  sourceBank: null,
  impactType: 'EXPENSE',
  ...overrides,
});

const details = (
  plannedEntries: PlannedEntry[],
  importedTransactions: ImportedTransaction[] = [],
  overrides: Partial<CategoryDetails> = {}
): CategoryDetails => ({
  month: '2026-11',
  categoryId: 'cat-1',
  categoryCode: 'housing',
  name: 'Moradia',
  impactType: 'EXPENSE',
  plannedEntries,
  importedTransactions,
  ...overrides,
});

const TODAY = new Date(2026, 10, 10);
const format = (input: CategoryDetails) => formatCategoryDetails(input, TODAY);
const firstItem = (input: CategoryDetails) => format(input).sections[0].items[0];

describe('formatCategoryDetails', () => {
  it('has no sections when there is nothing in the month', () => {
    expect(format(details([])).sections).toEqual([]);
  });

  it('splits pending from settled, each with its total', () => {
    const { sections } = format(
      details(
        [
          plannedEntry({ amountCents: 1000 }),
          plannedEntry({ id: 'entry-2', amountCents: 2000, status: 'CARRIED_OVER' }),
          plannedEntry({ id: 'entry-3', amountCents: 4000, status: 'RECONCILED', manuallyConfirmedAt: '2026-11-06T10:00:00Z' }),
        ],
        [transaction({ amountCents: 500 })]
      )
    );

    expect(sections.map((section) => [section.title, section.totalLabel, section.items.length])).toEqual([
      ['Pendente', `Total pendente: ${formatCurrencyCents(3000)}`, 2],
      ['Já pago', `Total pago: ${formatCurrencyCents(4500)}`, 2],
    ]);
  });

  it('subtracts a refund from the total and names it', () => {
    const [settled] = format(details([], [transaction({}), transaction({ id: 'tx-2', amountCents: -500 })])).sections;

    expect(settled.totalLabel).toBe(`Total pago: ${formatCurrencyCents(2000)}`);
    expect(settled.items.map((item) => item.amountLabel)).toEqual(['Valor pago', 'Valor estornado']);
  });

  it('lists what is due first, then entries without a due date, and the latest payment first', () => {
    const { sections } = format(
      details(
        [
          plannedEntry({ id: 'undated', dueDate: null }),
          plannedEntry({ id: 'later', dueDate: '2026-11-20' }),
          plannedEntry({ id: 'sooner', dueDate: '2026-11-05' }),
        ],
        [transaction({ id: 'old' }), transaction({ id: 'new', postedAt: '2026-11-09T00:00:00Z' })]
      )
    );

    expect(sections.map((section) => section.items.map((item) => item.id))).toEqual([
      ['sooner', 'later', 'undated'],
      ['new', 'old'],
    ]);
  });

  it('uses the words of an income', () => {
    const { sections } = format(
      details([plannedEntry({}), plannedEntry({ id: 'entry-2', status: 'RECONCILED' })], [], { impactType: 'INCOME' })
    );

    expect(sections[0].items[0]).toMatchObject({
      amountLabel: 'Valor a receber',
      statusLabel: 'Pendente (5 dias de atraso)',
      statusAction: { label: 'Já recebi', isUndo: false },
    });
    expect(sections[1]).toMatchObject({ title: 'Já recebido', items: [{ statusLabel: 'Recebido' }] });
  });

  it('falls back to the category name when untitled', () => {
    expect(firstItem(details([plannedEntry({ title: null })])).title).toBe('Moradia');
  });

  it('shows the due date with the installment, or that there is none', () => {
    const labels = format(
      details([plannedEntry({ installmentIndex: 2, installmentTotal: 6 }), plannedEntry({ id: 'entry-2', dueDate: null })])
    ).sections[0].items.map((item) => item.dateLabel);

    expect(labels).toEqual(['05/11/2026 · Parcela 2/6', 'Sem vencimento']);
  });

  it('dates an entry paid without a due date by the day it was confirmed', () => {
    const entry = plannedEntry({ dueDate: null, status: 'RECONCILED', manuallyConfirmedAt: '2026-11-06T12:00:00Z' });
    expect(firstItem(details([entry])).dateLabel).toBe('06/11/2026');
  });

  it('lets only an entry confirmed by hand be undone', () => {
    const manual = plannedEntry({ status: 'RECONCILED', manuallyConfirmedAt: '2026-11-06T10:00:00Z' });

    expect(firstItem(details([manual])).statusAction).toEqual({ label: 'Desfazer', isUndo: true });
    expect(firstItem(details([plannedEntry({ status: 'RECONCILED' })])).statusAction).toBeNull();
    expect(firstItem(details([], [transaction({})])).statusAction).toBeNull();
  });

  it('tells when the item is in a statement still open', () => {
    expect(firstItem(details([], [transaction({ isInvoiceOpen: true })])).statusLabel).toBe('Na fatura em aberto');
    expect(firstItem(details([], [transaction({})])).statusLabel).toBe('Pago');
  });

  it('removes an entry according to where it came from', () => {
    const removalOf = (overrides: Partial<PlannedEntry>) => firstItem(details([plannedEntry(overrides)])).editTarget.removal;

    expect(removalOf({})).toBe('DELETE');
    expect(removalOf({ templateId: 'template-1' })).toBe('CANCEL');
    expect(removalOf({ sourceBatchId: 'batch-1' })).toBeNull();
  });

  it('only lets entries that were typed in be edited as a whole', () => {
    expect(firstItem(details([plannedEntry({})])).editTarget.plannedEntry).not.toBeNull();
    expect(firstItem(details([plannedEntry({ sourceBatchId: 'batch-1' })])).editTarget.plannedEntry).toBeNull();
  });

  it('shows an imported transaction by merchant name and keeps the day of the statement', () => {
    const item = firstItem(details([], [transaction({ merchantName: 'Mercado Central' })]));

    expect(item).toMatchObject({ title: 'Mercado Central', dateLabel: '03/11/2026' });
    expect(item.registered.label).toBe('Data da importação');
    expect(item.editTarget).toMatchObject({ source: 'IMPORTED', removal: 'REMOVE_IMPORTED', description: 'PAG*MERCADO', plannedEntry: null });
  });

  it('gives a purchase without a category no category id to edit', () => {
    const item = firstItem(details([], [transaction({})], { categoryId: UNCATEGORIZED_CATEGORY_ID }));
    expect(item.editTarget.categoryId).toBeNull();
  });
});
