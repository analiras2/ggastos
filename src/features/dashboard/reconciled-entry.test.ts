import { describe, expect, it } from 'vitest';

import { isShownByItsTransaction } from '@/features/dashboard/reconciled-entry';

const row = (matchStatus: string, status = 'RECONCILED') => ({
  status,
  reconciliation_matches: [{ imported_transaction_id: 'tx-1', status: matchStatus }],
});

describe('isShownByItsTransaction', () => {
  it('hides a reconciled entry whose transaction is in the list', () => {
    expect(isShownByItsTransaction(row('AUTO_MATCHED'), new Set(['tx-1']))).toBe(true);
    expect(isShownByItsTransaction(row('MANUAL_MATCHED'), new Set(['tx-1']))).toBe(true);
  });

  it('keeps it when the transaction is elsewhere, the match was rejected or it is still pending', () => {
    expect(isShownByItsTransaction(row('AUTO_MATCHED'), new Set())).toBe(false);
    expect(isShownByItsTransaction(row('REJECTED'), new Set(['tx-1']))).toBe(false);
    expect(isShownByItsTransaction(row('AUTO_MATCHED', 'PLANNED'), new Set(['tx-1']))).toBe(false);
  });
});
