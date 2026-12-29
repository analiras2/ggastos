import type { ImpactType } from '@/shared/contracts/finance';

export const IMPORTED_DETAIL_COLUMNS =
  'id,custom_title,description,amount_cents,direction,status,posted_at,created_at,merchant_name,payment_method,tags,note,description_raw,statement_installment_index,statement_installment_total,statement_source_bank,impact_type';

type ImportedDetailRow = {
  id: string;
  custom_title: string | null;
  description: string;
  amount_cents: number;
  direction: string;
  status: string;
  posted_at: string;
  created_at: string;
  merchant_name: string | null;
  payment_method: string | null;
  tags: string[] | null;
  note: string | null;
  description_raw: string | null;
  statement_installment_index: number | null;
  statement_installment_total: number | null;
  statement_source_bank: string | null;
  impact_type: string;
};

// A refund on an expense, or a charge on an income, counts against the total: same rule as the
// month dashboard, so the details add up to the category's card.
export function signedAmountCents(row: { amount_cents: number; direction: string; impact_type: string }): number {
  const reducingDirection = (row.impact_type as ImpactType) === 'INCOME' ? 'DEBIT' : 'CREDIT';
  return row.impact_type !== 'TRANSFER' && row.direction === reducingDirection ? -row.amount_cents : row.amount_cents;
}

export function importedDetailFromRow(row: ImportedDetailRow) {
  return {
    id: row.id,
    customTitle: row.custom_title,
    description: row.description,
    amountCents: signedAmountCents(row),
    isInvoiceOpen: row.status === 'PENDING',
    postedAt: row.posted_at,
    createdAt: row.created_at,
    merchantName: row.merchant_name,
    paymentMethod: row.payment_method,
    tags: row.tags ?? [],
    note: row.note,
    descriptionRaw: row.description_raw,
    installmentIndex: row.statement_installment_index,
    installmentTotal: row.statement_installment_total,
    sourceBank: row.statement_source_bank,
    impactType: row.impact_type,
  };
}
