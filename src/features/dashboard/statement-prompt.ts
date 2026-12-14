import { dayKey } from '@/features/dashboard/format-transactions';

// Sheets that invite the user to import a statement. "statement-news" appears in the current
// month when no statement came in for a while; "close-month" appears in a past month that is
// still open, so the user checks the statement before closing it.
export type StatementPromptKind = 'statement-news' | 'close-month';

export type StatementPrompt = {
  kind: StatementPromptKind;
  // Identifies this showing; once dismissed, the same key does not show again.
  key: string;
  title: string;
  message: string;
  highlight: string;
};

export type StatementPromptInput = {
  monthKey: string;
  currentMonthKey: string;
  isReady: boolean;
  hasEntries: boolean;
  isMonthClosed: boolean;
  isClosingMonth: boolean;
  lastImportAt: string | null;
  now: Date;
};

export const STALE_IMPORT_DAYS = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const HIGHLIGHT = 'Menos trabalho manual, mais praticidade.';

const COPY: Record<StatementPromptKind, Pick<StatementPrompt, 'title' | 'message'>> = {
  'statement-news': {
    title: 'Sua fatura tem novidades?',
    message:
      'Importe a fatura atualizada para manter seus lançamentos em dia e acompanhar melhor quanto ainda tem disponível.',
  },
  'close-month': {
    title: 'Feche o mês organizado!',
    message:
      'Importe a fatura atualizada antes de fechar o mês, para conferir se todos os lançamentos estão em dia.',
  },
};

function isImportStale(lastImportAt: string | null, now: Date): boolean {
  if (!lastImportAt) {
    return true;
  }
  const elapsedDays = (now.getTime() - new Date(lastImportAt).getTime()) / MS_PER_DAY;
  return elapsedDays >= STALE_IMPORT_DAYS;
}

function pickKind(input: StatementPromptInput): StatementPromptKind | null {
  if (!input.isReady || !input.hasEntries || input.isMonthClosed || input.isClosingMonth) {
    return null;
  }
  if (input.monthKey < input.currentMonthKey) {
    return 'close-month';
  }
  if (input.monthKey === input.currentMonthKey && isImportStale(input.lastImportAt, input.now)) {
    return 'statement-news';
  }
  return null;
}

// At most one prompt of each kind a day, whichever month is open.
export function pickStatementPrompt(input: StatementPromptInput): StatementPrompt | null {
  const kind = pickKind(input);
  if (!kind) {
    return null;
  }
  return {
    kind,
    key: `${kind}:${dayKey(input.now)}`,
    highlight: HIGHLIGHT,
    ...COPY[kind],
  };
}
