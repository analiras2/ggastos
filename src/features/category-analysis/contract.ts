import { z } from 'zod';

import { monthSchema, type ImpactType } from '@/shared/contracts/finance';

const centsSchema = z.number().int();

// Transfers only move money around, so they have no analysis.
export type AnalysedImpactType = Exclude<ImpactType, 'TRANSFER'>;

export type AnalysedCategory = { id: string; name: string; color: string; impactType: AnalysedImpactType };

export type AnalysisScope = 'total' | 'month' | 'year';

const analysisMonthSchema = z.object({
  month: monthSchema,
  // The category's amounts.
  settledCents: centsSchema,
  pendingCents: centsSchema,
  // Everything settled in the month, by entry type.
  expenseCents: centsSchema,
  incomeCents: centsSchema,
  investmentCents: centsSchema,
});
export type AnalysisMonth = z.infer<typeof analysisMonthSchema>;

const topEntrySchema = z.object({
  scope: z.enum(['total', 'month', 'year']),
  title: z.string(),
  amountCents: centsSchema,
  entryCount: z.number().int(),
  amountRank: z.number().int(),
  countRank: z.number().int(),
});
export type TopEntry = z.infer<typeof topEntrySchema>;

export const categoryAnalysisSchema = z.object({
  month: monthSchema,
  // Oldest first; a month without movements is left out.
  months: z.array(analysisMonthSchema),
  topEntries: z.array(topEntrySchema),
});
export type CategoryAnalysis = z.infer<typeof categoryAnalysisSchema>;
