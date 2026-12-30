import { describe, expect, it } from 'vitest';

import { dueStatus } from '@/features/dashboard/due-status';

const TODAY = new Date(2026, 11, 30, 23, 50);

describe('dueStatus', () => {
  it.each([
    ['2027-01-02', 'faltam 3 dias', false],
    ['2026-12-31', 'falta 1 dia', false],
    ['2026-12-30', 'vence hoje', false],
    ['2026-12-29', '1 dia de atraso', true],
    ['2026-12-25', '5 dias de atraso', true],
  ])('words %s as "%s"', (dueDate, label, isLate) => {
    expect(dueStatus(dueDate, TODAY)).toEqual({ label, isLate });
  });

  it('says nothing without a due date', () => {
    expect(dueStatus(null, TODAY)).toBeNull();
  });
});
