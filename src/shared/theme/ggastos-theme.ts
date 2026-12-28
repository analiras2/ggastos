/**
 * GGastos design tokens, ported from the Claude Design project
 * (tokens/colors.css, typography.css, spacing.css).
 */

import type { ImpactType } from '@/shared/contracts/finance';

export const GgastosColors = {
  bgBase: '#FFFFFF',
  bgSurface: '#F2F2F7',
  bgSurfaceRaised: '#FFFFFF',
  inkStrong: '#000000',
  inkSoft: '#707070',
  inkFaint: '#8E8E93',
  inkFainter: '#AEAEB2',
  onPrimary: '#FFFFFF',
  backdrop: 'rgba(0, 0, 0, 0.4)',
  lineSoft: '#E5E5EA',
  lineSofter: '#E9E9E9',

  selection: '#FF2D55',
  link: '#0088FF',
  progress: '#007AFF',
  progressTrack: 'rgba(120, 120, 128, 0.16)',
  controlSoft: '#EDEDED',
  fieldDisabled: '#D9D9D9',
  skeleton: '#D1D1D6',

  bankNubank: '#AF52DE',
  bankBradesco: '#FF3B30',
  bankMercadoPago: '#32ADE6',

  brandPrimary: '#000000',
  brandPrimaryDark: '#000000',
  brandPrimarySoft: '#E9E9E9',
  brandPrimarySofter: '#F2F2F7',

  expense: '#E25C5C',
  expenseSoft: '#FBE7E7',
  income: '#34C759',
  incomeSoft: '#E3F7E8',
  investment: '#5856D6',
  investmentSoft: '#E7E7FA',
  transfer: '#8E8E93',
  transferSoft: '#F2F2F7',
  warning: '#C28A2C',
  warningSoft: '#F5E7CE',

  statusPendenteBg: '#F5E7CE',
  statusPendenteFg: '#8A6416',
} as const;

export type EntryKind = 'despesa' | 'receita' | 'investimento' | 'transferencia';

export const ENTRY_KIND_BY_IMPACT: Record<ImpactType, EntryKind> = {
  EXPENSE: 'despesa',
  INCOME: 'receita',
  INVESTMENT: 'investimento',
  TRANSFER: 'transferencia',
};

export const KindColors: Record<EntryKind, string> = {
  despesa: GgastosColors.expense,
  receita: GgastosColors.income,
  investimento: GgastosColors.investment,
  transferencia: GgastosColors.transfer,
};

export type StatusChipStatus =
  | 'PLANEJADO'
  | 'REALIZADO'
  | 'PENDENTE'
  | 'CONCILIADO AUTO'
  | 'CONCILIADO MANUAL'
  | 'CANCELADO';

export const GgastosFonts = {
  display: 'SpaceGrotesk_700Bold',
  displaySemibold: 'SpaceGrotesk_600SemiBold',
  body: 'Manrope_500Medium',
  bodySemibold: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
} as const;

export const GgastosType = {
  displayXl: { fontFamily: GgastosFonts.display, fontSize: 44, lineHeight: 46 },
  displayLg: { fontFamily: GgastosFonts.display, fontSize: 34, lineHeight: 37 },
  displayMd: { fontFamily: GgastosFonts.displaySemibold, fontSize: 26, lineHeight: 30 },
  displaySm: { fontFamily: GgastosFonts.displaySemibold, fontSize: 20, lineHeight: 24 },
  bodyLg: { fontFamily: GgastosFonts.body, fontSize: 17, lineHeight: 25 },
  bodyMd: { fontFamily: GgastosFonts.body, fontSize: 15, lineHeight: 22 },
  bodySm: { fontFamily: GgastosFonts.body, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: GgastosFonts.bodySemibold, fontSize: 12, lineHeight: 16 },
  labelCaps: {
    fontFamily: GgastosFonts.bodyBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.7,
    textTransform: 'uppercase' as const,
  },
  micro: { fontFamily: GgastosFonts.body, fontSize: 11, lineHeight: 14 },
} as const;

export const GgastosSpacing = {
  space1: 4,
  space2: 8,
  space3: 12,
  space4: 16,
  space5: 20,
  space6: 24,
  space7: 32,
  space8: 40,
  space9: 48,
  space10: 64,
} as const;

export const GgastosRadius = {
  xs: 8,
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;

export const GgastosShadow = {
  card: {
    shadowColor: '#000000',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
} as const;
