import { currentMonthKey } from '@/shared/lib/month';
import { pickDashboardNotice, type DashboardNotice, type DashboardNoticeKey } from '@/features/dashboard/dashboard-notice';
import type { DashboardViewModel } from '@/features/dashboard/dashboard-view-model-types';

export type DashboardNoticeView = DashboardNotice & { onAction?: () => void };

// Picks the notice for the month and wires its button to the matching dashboard action.
export function useDashboardNotice(viewModel: DashboardViewModel): DashboardNoticeView | null {
  const { wallet, closeMonthBanner, data, monthKey } = viewModel;
  const notice = pickDashboardNotice({
    closingStatusMessage: closeMonthBanner?.message ?? null,
    isWalletConfigured: wallet.isConfigured,
    isWalletLoading: wallet.isLoading,
    isReady: viewModel.loadStatus === 'ready',
    isClosingMonth: viewModel.isClosingMonth,
    isMonthClosed: viewModel.isMonthClosed,
    hasEntries: data.categories.length > 0 || viewModel.uncategorized !== null,
    isCurrentMonth: viewModel.isCurrentMonth,
    isPastMonth: monthKey < currentMonthKey(),
  });
  if (!notice) {
    return null;
  }

  const actions: Record<DashboardNoticeKey, (() => void) | undefined> = {
    'closing-status': undefined,
    'set-wallet': viewModel.handleOpenWalletSheet,
    'month-closed': viewModel.handleCloseMonth,
    'close-month': viewModel.handleCloseMonth,
    'import-statement': viewModel.handleOpenStatementImport,
  };
  return { ...notice, onAction: actions[notice.key] };
}
