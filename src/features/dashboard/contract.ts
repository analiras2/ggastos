import { z } from 'zod';

import { impactTypeSchema, monthSchema } from '@/shared/contracts/finance';

const centsSchema = z.number().int();

export const monthDashboardSchema = z.object({
  month: monthSchema,
  summary: z.object({
    plannedIncomeCents: centsSchema,
    actualIncomeCents: centsSchema,
    plannedExpenseCents: centsSchema,
    actualExpenseCents: centsSchema,
    plannedInvestmentCents: centsSchema,
    actualInvestmentCents: centsSchema,
    expectedBalanceCents: centsSchema,
    currentBalanceCents: centsSchema,
    committedRemainingCents: centsSchema,
    openExpenseCents: centsSchema.default(0),
  }),
  categories: z.array(
    z.object({
      categoryId: z.string().uuid(),
      categoryCode: z.string(),
      name: z.string(),
      impactType: impactTypeSchema,
      plannedCents: centsSchema,
      actualCents: centsSchema,
      deltaCents: centsSchema,
      // Planned entries plus imported items not matched to one, so a reconciled pair counts once.
      entryCount: z.number().int().nonnegative().default(0),
    })
  ),
});
export type MonthDashboard = z.infer<typeof monthDashboardSchema>;
export type CategoryDashboardEntry = MonthDashboard['categories'][number];

export const PLANNED_ENTRY_STATUSES = [
  'PLANNED',
  'PROJECTED',
  'RECONCILED',
  'CANCELLED',
  'CARRIED_OVER',
] as const;

export const categoryDetailsSchema = z.object({
  month: monthSchema,
  categoryId: z.string().uuid(),
  categoryCode: z.string(),
  name: z.string(),
  impactType: impactTypeSchema,
  plannedEntries: z.array(
    z.object({
      id: z.string().uuid(),
      // A planned entry typed in without a title stays untitled until a statement import names it.
      title: z.string().nullable(),
      amountCents: centsSchema,
      status: z.enum(PLANNED_ENTRY_STATUSES),
      dueDate: z.string().nullable(),
      installmentIndex: z.number().int().nullable(),
      installmentTotal: z.number().int().nullable(),
      manuallyConfirmedAt: z.string().nullable(),
      paymentMethod: z.string().nullable().default(null),
      tags: z.array(z.string()).default([]),
      note: z.string().nullable().default(null),
      // Set when the entry was planned by a statement import (its installments), not typed in.
      sourceBatchId: z.string().nullable().default(null),
      templateId: z.string().nullable().default(null),
      createdAt: z.string(),
    })
  ),
  importedTransactions: z.array(
    z.object({
      id: z.string().uuid(),
      // Title given by the user; the description stays as the bank wrote it.
      customTitle: z.string().nullable().default(null),
      description: z.string(),
      // Negative when it reduces the total, such as a refund.
      amountCents: centsSchema,
      // The item belongs to a card statement that has not been paid yet.
      isInvoiceOpen: z.boolean().default(false),
      postedAt: z.string(),
      createdAt: z.string(),
      merchantName: z.string().nullable(),
      paymentMethod: z.string().nullable().default(null),
      tags: z.array(z.string()).default([]),
      note: z.string().nullable().default(null),
      descriptionRaw: z.string().nullable().default(null),
      installmentIndex: z.number().int().nullable().default(null),
      installmentTotal: z.number().int().nullable().default(null),
      sourceBank: z.string().nullable().default(null),
      impactType: impactTypeSchema.default('EXPENSE'),
    })
  ),
});
export type CategoryDetails = z.infer<typeof categoryDetailsSchema>;

// One movement of the month for the "Transações" tab: a planned entry or an imported item
// that no planned entry claimed.
export const monthTransactionSchema = z.object({
  id: z.string().uuid(),
  source: z.enum(['PLANNED', 'IMPORTED']),
  title: z.string(),
  categoryId: z.string().uuid().nullable(),
  categoryCode: z.string().nullable(),
  categoryName: z.string().nullable(),
  impactType: impactTypeSchema,
  amountCents: centsSchema,
  date: z.string().nullable(),
  isSettled: z.boolean(),
});
export type MonthTransaction = z.infer<typeof monthTransactionSchema>;

export const monthTransactionsSchema = z.object({
  month: monthSchema,
  items: z.array(monthTransactionSchema),
  lastImportAt: z.string().nullable(),
});
export type MonthTransactions = z.infer<typeof monthTransactionsSchema>;
