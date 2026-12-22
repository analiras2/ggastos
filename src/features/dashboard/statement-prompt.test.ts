import { describe, expect, it, vi } from 'vitest';

import { pickStatementPrompt, type StatementPromptInput } from '@/features/dashboard/statement-prompt';

vi.mock('@/features/categories', () => ({
  resolveCategoryColor: () => 'color',
  resolveCategoryIcon: (_categoryId: string, fallbackIcon: string) => fallbackIcon,
}));

const NOW = new Date(2026, 11, 14, 10);

function input(overrides: Partial<StatementPromptInput> = {}): StatementPromptInput {
  return {
    monthKey: '2026-12',
    currentMonthKey: '2026-12',
    isReady: true,
    hasEntries: true,
    isMonthClosed: false,
    isClosingMonth: false,
    lastImportAt: null,
    now: NOW,
    ...overrides,
  };
}

describe('pickStatementPrompt', () => {
  it('suggests a new statement in the current month when none came in for a week', () => {
    expect(pickStatementPrompt(input())?.kind).toBe('statement-news');
    expect(pickStatementPrompt(input({ lastImportAt: '2026-12-01T10:00:00Z' }))?.kind).toBe('statement-news');
  });

  it('stays quiet after a recent import', () => {
    expect(pickStatementPrompt(input({ lastImportAt: '2026-12-12T10:00:00Z' }))).toBeNull();
  });

  it('asks to check the statement before closing a past open month', () => {
    const prompt = pickStatementPrompt(input({ monthKey: '2026-11', lastImportAt: '2026-12-13T10:00:00Z' }));
    expect(prompt?.kind).toBe('close-month');
    expect(prompt?.key).toBe('close-month:2026-12-14');
  });

  it('shows nothing for future, empty, closed or closing months', () => {
    expect(pickStatementPrompt(input({ monthKey: '2027-01' }))).toBeNull();
    expect(pickStatementPrompt(input({ hasEntries: false }))).toBeNull();
    expect(pickStatementPrompt(input({ isMonthClosed: true }))).toBeNull();
    expect(pickStatementPrompt(input({ isClosingMonth: true }))).toBeNull();
    expect(pickStatementPrompt(input({ isReady: false }))).toBeNull();
  });
});
