import { useCallback, useMemo, useState } from 'react';

import type { DashboardViewModel } from '@/features/dashboard/dashboard-view-model-types';
import { dayKey } from '@/features/dashboard/format-transactions';
import { pickStatementPrompt, type StatementPrompt } from '@/features/dashboard/statement-prompt';
import { currentMonthKey } from '@/shared/lib/month';

const STORAGE_KEY = 'ggastos.statement-prompt.dismissed';

// Storage can be missing or blocked (private window), so every access is guarded.
function readDismissed(): string[] {
  try {
    const stored = globalThis.localStorage?.getItem(STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function writeDismissed(keys: string[]): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(keys));
  } catch {
    // The prompt stays hidden until the page is closed.
  }
}

export type StatementPromptState = {
  prompt: StatementPrompt | null;
  onImport: () => void;
  onDismiss: () => void;
};

// Opens "Sua fatura tem novidades?" or "Feche o mês organizado!" at most once a day each.
export function useStatementPrompt(
  viewModel: DashboardViewModel,
  hasEntries: boolean,
  lastImportAt: string | null,
  isTransactionsReady: boolean
): StatementPromptState {
  const [dismissed, setDismissed] = useState<string[]>(readDismissed);
  const { handleOpenStatementImport } = viewModel;

  const candidate = useMemo(
    () =>
      pickStatementPrompt({
        monthKey: viewModel.monthKey,
        currentMonthKey: currentMonthKey(),
        isReady: viewModel.loadStatus === 'ready' && isTransactionsReady,
        hasEntries,
        isMonthClosed: viewModel.isMonthClosed,
        isClosingMonth: viewModel.isClosingMonth,
        lastImportAt,
        now: new Date(),
      }),
    [viewModel.monthKey, viewModel.loadStatus, viewModel.isMonthClosed, viewModel.isClosingMonth, isTransactionsReady, hasEntries, lastImportAt]
  );
  const prompt = candidate && !dismissed.includes(candidate.key) ? candidate : null;

  const dismiss = useCallback(() => {
    if (!prompt) {
      return;
    }
    // Keys end with the day; only today's matter, so older ones are dropped to keep the list short.
    const today = dayKey(new Date());
    const next = [...dismissed.filter((key) => key.endsWith(today)), prompt.key];
    writeDismissed(next);
    setDismissed(next);
  }, [dismissed, prompt]);

  const onImport = useCallback(() => {
    dismiss();
    handleOpenStatementImport();
  }, [dismiss, handleOpenStatementImport]);

  return { prompt, onImport, onDismiss: dismiss };
}
