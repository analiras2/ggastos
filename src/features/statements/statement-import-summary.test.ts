import { describe, expect, it } from 'vitest';

import { summarizeImports } from '@/features/statements/statement-import-summary';

describe('summarizeImports', () => {
  it('describes one file', () => {
    expect(summarizeImports([{ rowsImported: 1, rowsDuplicated: 0 }])).toBe('1 fatura importada: 1 lançamento novo.');
  });

  it('adds up several files and mentions the rows that were already there', () => {
    expect(
      summarizeImports([
        { rowsImported: 7, rowsDuplicated: 2 },
        { rowsImported: 5, rowsDuplicated: 1 },
      ])
    ).toBe('2 faturas importadas: 12 lançamentos novos e 3 já existentes.');
  });
});
