import { paymentMethodLabel } from '@/shared/lib/payment-method-label';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { formatDateToBrazilian, formatIsoDateToBrazilian } from '@/shared/lib/form-utils';
import type { ImpactType } from '@/shared/contracts/finance';
import type { EditablePlannedEntry } from '@/features/planned-entries';
import type { CategoryDetails } from '@/features/dashboard/contract';
import type { ItemRemoval } from '@/shared/lib/item-removal';

export type DetailLine = { label: string; value: string };

// What the edit sheet needs to change an item's category and tags.
export type EditTarget = {
  source: 'PLANNED' | 'IMPORTED';
  id: string;
  title: string;
  // Null for a purchase that has no category yet.
  categoryId: string | null;
  impactType: ImpactType;
  tags: string[];
  // Set when the entry was typed in, so the whole "Novo lançamento" form can edit it.
  plannedEntry: EditablePlannedEntry | null;
  // How the item can be removed; null when it cannot be.
  removal: ItemRemoval | null;
  // The statement description the category rules match on; null for a planned entry.
  description: string | null;
};

type PlannedEntry = CategoryDetails['plannedEntries'][number];
type ImportedTransaction = CategoryDetails['importedTransactions'][number];

const BANK_LABELS: Record<string, string> = { BRADESCO: 'Bradesco', NUBANK: 'Nubank', MERCADO_PAGO: 'Mercado Pago' };

function installmentText(index: number | null, total: number | null): string | null {
  return index !== null && total !== null ? `${index} de ${total}` : null;
}

function toLines(candidates: [string, string | null | undefined][]): DetailLine[] {
  return candidates
    .filter((candidate): candidate is [string, string] => Boolean(candidate[1]?.trim()))
    .map(([label, value]) => ({ label, value }));
}

// "05/11/2026 às 14:30", in the user's time zone.
export function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatDateToBrazilian(date)} às ${hours}:${minutes}`;
}

export function plannedDetailLines(entry: PlannedEntry, categoryName: string): DetailLine[] {
  return toLines([
    ['Valor', formatCurrencyCents(entry.amountCents)],
    ['Categoria', categoryName],
    ['Vencimento', entry.dueDate ? formatIsoDateToBrazilian(entry.dueDate) : null],
    ['Parcela', installmentText(entry.installmentIndex, entry.installmentTotal)],
    ['Forma de pagamento', paymentMethodLabel(entry.paymentMethod)],
    ['Observação', entry.note],
  ]);
}

// The user's own title wins over the merchant name and the bank description.
export function transactionTitle(transaction: ImportedTransaction): string {
  return transaction.customTitle ?? transaction.merchantName ?? transaction.description;
}

// What the bank wrote, when it is not what the title already shows.
function originalDescription(transaction: ImportedTransaction): string | null {
  const original = transaction.descriptionRaw ?? transaction.description;
  const shown = transaction.customTitle ?? transaction.description;
  return original === shown ? null : original;
}

export function transactionDetailLines(transaction: ImportedTransaction, categoryName: string): DetailLine[] {
  return toLines([
    ['Valor', formatCurrencyCents(transaction.amountCents)],
    ['Categoria', categoryName],
    ['Data', formatIsoDateToBrazilian(transaction.postedAt)],
    ['Estabelecimento', transaction.merchantName],
    ['Descrição original', originalDescription(transaction)],
    ['Parcela', installmentText(transaction.installmentIndex, transaction.installmentTotal)],
    ['Forma de pagamento', paymentMethodLabel(transaction.paymentMethod)],
    ['Origem', transaction.sourceBank ? `Fatura ${BANK_LABELS[transaction.sourceBank] ?? transaction.sourceBank}` : null],
    ['Observação', transaction.note],
  ]);
}
