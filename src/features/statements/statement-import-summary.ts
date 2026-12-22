import { countLabel } from '@/shared/lib/counts';
import type { ImportCardStatementResult } from '@/features/statements/use-import-card-statement';

type ImportCounters = Pick<ImportCardStatementResult, 'rowsImported' | 'rowsDuplicated'>;

// One line about every file of an import: "2 faturas importadas: 14 lançamentos novos e 3 já existentes."
export function summarizeImports(results: readonly ImportCounters[]): string {
  const imported = results.reduce((total, result) => total + result.rowsImported, 0);
  const duplicated = results.reduce((total, result) => total + result.rowsDuplicated, 0);
  const files = countLabel(results.length, 'fatura importada', 'faturas importadas');
  const entries = countLabel(imported, 'lançamento novo', 'lançamentos novos');
  const repeated = duplicated > 0 ? ` e ${countLabel(duplicated, 'já existente', 'já existentes')}` : '';
  return `${files}: ${entries}${repeated}.`;
}
