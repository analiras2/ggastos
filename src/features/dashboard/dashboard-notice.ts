// The single black notice at the top of the home screen. The screen maps each key to its action.
export type DashboardNoticeKey = 'closing-status' | 'set-wallet' | 'month-closed' | 'close-month' | 'import-statement';

export type DashboardNotice = {
  key: DashboardNoticeKey;
  title: string | null;
  message: string;
  actionLabel: string | null;
};

export type DashboardNoticeInput = {
  closingStatusMessage: string | null;
  isWalletConfigured: boolean;
  isWalletLoading: boolean;
  isReady: boolean;
  isClosingMonth: boolean;
  isMonthClosed: boolean;
  hasEntries: boolean;
  isCurrentMonth: boolean;
  isPastMonth: boolean;
};

// Most important first: what is happening now, then setup, then the month's own state.
export function pickDashboardNotice(input: DashboardNoticeInput): DashboardNotice | null {
  if (input.closingStatusMessage) {
    return { key: 'closing-status', title: null, message: input.closingStatusMessage, actionLabel: null };
  }
  if (!input.isWalletLoading && !input.isWalletConfigured) {
    return {
      key: 'set-wallet',
      title: null,
      message: 'Informe o saldo atual da sua carteira para começar.',
      actionLabel: 'Informar saldo',
    };
  }
  if (!input.isReady || input.isClosingMonth) {
    return null;
  }
  if (input.isMonthClosed) {
    return {
      key: 'month-closed',
      title: 'Mês fechado',
      message: 'Para alterar alguma receita ou despesa, clique em ajustar.',
      actionLabel: 'Ajustar mês',
    };
  }
  if (!input.hasEntries) {
    return null;
  }
  if (input.isPastMonth) {
    return {
      key: 'close-month',
      title: 'Terminou o mês?',
      message: 'Feche para consolidar no Anual.',
      actionLabel: 'Fechar mês',
    };
  }
  if (input.isCurrentMonth) {
    return {
      key: 'import-statement',
      title: null,
      message: 'Adicione sua fatura e facilite o controle dos seus gastos.',
      actionLabel: 'Importar fatura',
    };
  }
  return null;
}
