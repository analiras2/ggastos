import { describe, expect, it } from 'vitest';

import { isStatementBank } from '@/features/statements/statement-bank';

describe('isStatementBank', () => {
  it('accepts the supported banks only', () => {
    expect(isStatementBank('NUBANK')).toBe(true);
    expect(isStatementBank('BRADESCO')).toBe(true);
    expect(isStatementBank('MERCADO_PAGO')).toBe(true);
    expect(isStatementBank('ITAU')).toBe(false);
    expect(isStatementBank('toString')).toBe(false);
    expect(isStatementBank('')).toBe(false);
    expect(isStatementBank(null)).toBe(false);
  });
});
