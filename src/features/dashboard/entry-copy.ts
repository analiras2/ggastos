import type { ImpactType } from '@/shared/contracts/finance';

type EntryCopy = {
  pendingAmount: string;
  settledAmount: string;
  settledTitle: string;
  settledTotal: string;
  settledStatus: string;
  settleAction: string;
};

// The words for an entry still open and one already settled, by entry type.
export const ENTRY_COPY: Record<ImpactType, EntryCopy> = {
  EXPENSE: {
    pendingAmount: 'Valor a pagar',
    settledAmount: 'Valor pago',
    settledTitle: 'Já pago',
    settledTotal: 'Total pago',
    settledStatus: 'Pago',
    settleAction: 'Já paguei',
  },
  INCOME: {
    pendingAmount: 'Valor a receber',
    settledAmount: 'Valor recebido',
    settledTitle: 'Já recebido',
    settledTotal: 'Total recebido',
    settledStatus: 'Recebido',
    settleAction: 'Já recebi',
  },
  INVESTMENT: {
    pendingAmount: 'Valor a investir',
    settledAmount: 'Valor investido',
    settledTitle: 'Já investido',
    settledTotal: 'Total investido',
    settledStatus: 'Investido',
    settleAction: 'Já investi',
  },
  TRANSFER: {
    pendingAmount: 'Valor a transferir',
    settledAmount: 'Valor transferido',
    settledTitle: 'Já transferido',
    settledTotal: 'Total transferido',
    settledStatus: 'Transferido',
    settleAction: 'Já transferi',
  },
};

export const REFUND_AMOUNT_LABEL = 'Valor estornado';
