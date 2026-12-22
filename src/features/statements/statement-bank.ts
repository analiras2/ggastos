import { GgastosColors } from '@/shared/theme/ggastos-theme';
import type { StatementBank } from '@/features/statements/use-import-card-statement';

export const BANK_NAMES: Record<StatementBank, string> = {
  NUBANK: 'Nubank',
  BRADESCO: 'Bradesco',
  MERCADO_PAGO: 'Mercado Pago',
};

export const BANK_COLORS: Record<StatementBank, string> = {
  NUBANK: GgastosColors.bankNubank,
  BRADESCO: GgastosColors.bankBradesco,
  MERCADO_PAGO: GgastosColors.bankMercadoPago,
};

export function isStatementBank(value: string | null): value is StatementBank {
  return value !== null && Object.hasOwn(BANK_NAMES, value);
}
