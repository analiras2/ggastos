import { describe, expect, it } from 'vitest';

import { pickDashboardNotice, type DashboardNoticeInput } from '@/features/dashboard/dashboard-notice';

const input = (overrides: Partial<DashboardNoticeInput> = {}): DashboardNoticeInput => ({
  closingStatusMessage: null,
  isWalletConfigured: true,
  isWalletLoading: false,
  isReady: true,
  isClosingMonth: false,
  isMonthClosed: false,
  hasEntries: true,
  isCurrentMonth: true,
  isPastMonth: false,
  ...overrides,
});

const keyOf = (overrides: Partial<DashboardNoticeInput>) => pickDashboardNotice(input(overrides))?.key ?? null;

describe('pickDashboardNotice', () => {
  it('shows the closing progress above everything else', () => {
    const notice = pickDashboardNotice(input({ closingStatusMessage: 'Fechando...', isWalletConfigured: false }));

    expect(notice).toEqual({ key: 'closing-status', title: null, message: 'Fechando...', actionLabel: null });
  });

  it('asks for the wallet balance once it is known to be missing', () => {
    expect(keyOf({ isWalletConfigured: false })).toBe('set-wallet');
    expect(keyOf({ isWalletConfigured: false, isWalletLoading: true })).toBe('import-statement');
  });

  it('shows nothing while the month loads or is being closed', () => {
    expect(keyOf({ isReady: false })).toBeNull();
    expect(keyOf({ isClosingMonth: true })).toBeNull();
  });

  it('offers to adjust a closed month, even an empty one', () => {
    expect(keyOf({ isMonthClosed: true, isPastMonth: true })).toBe('month-closed');
    expect(keyOf({ isMonthClosed: true, hasEntries: false })).toBe('month-closed');
  });

  it('leaves an empty open month to the empty state', () => {
    expect(keyOf({ hasEntries: false })).toBeNull();
  });

  it('offers to close a past month and to import a statement in the current one', () => {
    expect(keyOf({ isCurrentMonth: false, isPastMonth: true })).toBe('close-month');
    expect(keyOf({})).toBe('import-statement');
  });

  it('shows nothing for a future month', () => {
    expect(keyOf({ isCurrentMonth: false, isPastMonth: false })).toBeNull();
  });
});
