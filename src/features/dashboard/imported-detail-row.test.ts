import { describe, expect, it } from 'vitest';

import { signedAmountCents } from '@/features/dashboard/imported-detail-row';

describe('signedAmountCents', () => {
  it.each([
    ['EXPENSE', 'DEBIT', 100],
    ['EXPENSE', 'CREDIT', -100],
    ['INVESTMENT', 'CREDIT', -100],
    ['INCOME', 'CREDIT', 100],
    ['INCOME', 'DEBIT', -100],
    ['TRANSFER', 'CREDIT', 100],
  ])('%s with a %s is %i', (impactType, direction, expected) => {
    expect(signedAmountCents({ amount_cents: 100, direction, impact_type: impactType })).toBe(expected);
  });
});
