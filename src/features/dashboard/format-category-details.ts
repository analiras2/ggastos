import type { CategoryEntrySection, CategoryEntryView, CategoryDetailsView } from '@/features/dashboard/category-details-view';
import type { CategoryDetails } from '@/features/dashboard/contract';
import { dueStatus } from '@/features/dashboard/due-status';
import { ENTRY_COPY, REFUND_AMOUNT_LABEL } from '@/features/dashboard/entry-copy';
import {
  formatTimestamp,
  plannedDetailLines,
  transactionDetailLines,
  transactionTitle,
} from '@/features/dashboard/format-item-details';
import { UNCATEGORIZED_CATEGORY_ID } from '@/features/dashboard/uncategorized';
import { buildEditablePlannedEntry } from '@/features/planned-entries';
import { formatDateToBrazilian, formatDateToIso, formatIsoDateToBrazilian } from '@/shared/lib/form-utils';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import type { ItemRemoval } from '@/shared/lib/item-removal';

type PlannedEntry = CategoryDetails['plannedEntries'][number];
type ImportedTransaction = CategoryDetails['importedTransactions'][number];

// An entry with what is needed to sort it and add it up.
type SortableEntry = { view: CategoryEntryView; sortDate: string; amountCents: number };

const PENDING_TITLE = 'Pendente';
const PENDING_TOTAL = 'Total pendente';
const OPEN_INVOICE_STATUS = 'Na fatura em aberto';
const UNDO_LABEL = 'Desfazer';
const NO_DUE_DATE_LABEL = 'Sem vencimento';
// Sorts after any real date, so entries without one close the pending list.
const NO_DATE_SORT_KEY = '9999';

// Entries from a statement cannot be removed; one from a recurrence is cancelled; the rest are deleted.
function removalOf(entry: CategoryDetails['plannedEntries'][number]): ItemRemoval | null {
  if (entry.sourceBatchId !== null) {
    return null;
  }
  return entry.templateId !== null ? 'CANCEL' : 'DELETE';
}

function dateLabel(date: string | null, installmentIndex: number | null, installmentTotal: number | null): string {
  const parts = [date ?? NO_DUE_DATE_LABEL];
  if (installmentIndex !== null && installmentTotal !== null) {
    parts.push(`Parcela ${installmentIndex}/${installmentTotal}`);
  }
  return parts.join(' · ');
}

function plannedView(entry: PlannedEntry, details: CategoryDetails, today: Date): SortableEntry {
  const copy = ENTRY_COPY[details.impactType];
  const title = entry.title ?? details.name;
  const isSettled = entry.status === 'RECONCILED';
  const canUndo = isSettled && entry.manuallyConfirmedAt !== null;
  const due = isSettled ? null : dueStatus(entry.dueDate, today);
  // Paid without a due date: the day it was confirmed.
  const paidDate = isSettled && entry.manuallyConfirmedAt ? new Date(entry.manuallyConfirmedAt) : null;
  const shownDate = entry.dueDate ? formatIsoDateToBrazilian(entry.dueDate) : paidDate && formatDateToBrazilian(paidDate);

  return {
    amountCents: entry.amountCents,
    sortDate: entry.dueDate ?? (paidDate ? formatDateToIso(paidDate) : NO_DATE_SORT_KEY),
    view: {
      id: entry.id,
      title,
      dateLabel: dateLabel(shownDate, entry.installmentIndex, entry.installmentTotal),
      due,
      amountLabel: isSettled ? copy.settledAmount : copy.pendingAmount,
      amount: formatCurrencyCents(entry.amountCents),
      isSettled,
      statusLabel: isSettled ? copy.settledStatus : `${PENDING_TITLE}${due ? ` (${due.label})` : ''}`,
      statusAction: isSettled
        ? canUndo ? { label: UNDO_LABEL, isUndo: true } : null
        : { label: copy.settleAction, isUndo: false },
      tags: entry.tags,
      registered: { label: 'Data do cadastro', value: formatTimestamp(entry.createdAt) },
      details: plannedDetailLines(entry, details.name),
      editTarget: {
        source: 'PLANNED',
        id: entry.id,
        title,
        categoryId: details.categoryId,
        impactType: details.impactType,
        tags: entry.tags,
        plannedEntry:
          entry.sourceBatchId === null
            ? buildEditablePlannedEntry({ ...entry, impactType: details.impactType, categoryId: details.categoryId })
            : null,
        removal: removalOf(entry),
        description: null,
      },
    },
  };
}

function importedView(transaction: ImportedTransaction, details: CategoryDetails): SortableEntry {
  const copy = ENTRY_COPY[transaction.impactType];
  const title = transactionTitle(transaction);

  return {
    amountCents: transaction.amountCents,
    sortDate: transaction.postedAt,
    view: {
      id: transaction.id,
      title,
      dateLabel: dateLabel(formatIsoDateToBrazilian(transaction.postedAt), transaction.installmentIndex, transaction.installmentTotal),
      due: null,
      amountLabel: transaction.amountCents < 0 ? REFUND_AMOUNT_LABEL : copy.settledAmount,
      amount: formatCurrencyCents(transaction.amountCents),
      isSettled: true,
      statusLabel: transaction.isInvoiceOpen ? OPEN_INVOICE_STATUS : copy.settledStatus,
      statusAction: null,
      tags: transaction.tags,
      registered: { label: 'Data da importação', value: formatTimestamp(transaction.createdAt) },
      details: transactionDetailLines(transaction, details.name),
      editTarget: {
        source: 'IMPORTED',
        id: transaction.id,
        title,
        categoryId: details.categoryId === UNCATEGORIZED_CATEGORY_ID ? null : details.categoryId,
        impactType: transaction.impactType,
        tags: transaction.tags,
        plannedEntry: null,
        removal: 'REMOVE_IMPORTED',
        description: transaction.description,
      },
    },
  };
}

function toSection(title: string, totalName: string, entries: SortableEntry[]): CategoryEntrySection {
  const totalCents = entries.reduce((sum, entry) => sum + entry.amountCents, 0);
  return { title, totalLabel: `${totalName}: ${formatCurrencyCents(totalCents)}`, items: entries.map((entry) => entry.view) };
}

export function formatCategoryDetails(details: CategoryDetails, today: Date): CategoryDetailsView {
  const copy = ENTRY_COPY[details.impactType];
  const entries = [
    ...details.plannedEntries.map((entry) => plannedView(entry, details, today)),
    ...details.importedTransactions.map((transaction) => importedView(transaction, details)),
  ];
  // What is due first comes first; what was paid last comes first.
  const pending = entries.filter((entry) => !entry.view.isSettled).sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  const settled = entries.filter((entry) => entry.view.isSettled).sort((a, b) => b.sortDate.localeCompare(a.sortDate));

  return {
    sections: [
      toSection(PENDING_TITLE, PENDING_TOTAL, pending),
      toSection(copy.settledTitle, copy.settledTotal, settled),
    ].filter((section) => section.items.length > 0),
  };
}
