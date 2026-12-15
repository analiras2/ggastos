import { resolveCategoryColor, resolveCategoryIcon, type CategoryAppearanceMap } from '@/features/categories';
import type { MonthTransaction } from '@/features/dashboard/contract';
import { iconForCategory } from '@/features/dashboard/format-dashboard';
import { UNCATEGORIZED_LABEL, type ImpactType } from '@/shared/contracts/finance';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { MONTH_LABELS } from '@/shared/lib/month';
import { GgastosColors } from '@/shared/theme/ggastos-theme';

export type TransactionTone = 'in' | 'out';

export type TransactionRowView = {
  id: string;
  title: string;
  categoryLabel: string;
  icon: string;
  color: string;
  statusLabel: string;
  amount: string;
  tone: TransactionTone;
  categoryId: string | null;
  impactType: ImpactType;
};

export type TransactionDayGroup = {
  key: string;
  label: string;
  rows: TransactionRowView[];
};

const NO_DATE_KEY = 'no-date';
const NO_DATE_LABEL = 'Sem data';
const UNCATEGORIZED_ICON = 'circle';
const ONE_DAY = 1;

const SETTLED_LABELS: Record<ImpactType, string> = {
  INCOME: 'Valor recebido',
  EXPENSE: 'Valor pago',
  INVESTMENT: 'Valor investido',
  TRANSFER: 'Valor transferido',
};
const PENDING_LABEL = 'Valor pendente';

export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function shiftDay(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// "Hoje", "Ontem", "Amanhã" or "12 de dezembro".
export function dayLabel(dateKey: string, today: Date): string {
  if (dateKey === dayKey(today)) {
    return 'Hoje';
  }
  if (dateKey === dayKey(shiftDay(today, -ONE_DAY))) {
    return 'Ontem';
  }
  if (dateKey === dayKey(shiftDay(today, ONE_DAY))) {
    return 'Amanhã';
  }
  const [, monthPart, dayPart] = dateKey.split('-').map(Number);
  const monthName = MONTH_LABELS[monthPart - 1]?.toLowerCase() ?? '';
  return `${dayPart} de ${monthName}`;
}

// Income shows as is; money going out carries a minus (a refund, a plus).
export function signedAmount(amountCents: number, tone: TransactionTone): string {
  const formatted = formatCurrencyCents(Math.abs(amountCents));
  if (tone === 'in') {
    return amountCents < 0 ? `-${formatted}` : formatted;
  }
  return amountCents < 0 ? `+${formatted}` : `-${formatted}`;
}

function toRow(item: MonthTransaction, appearance?: CategoryAppearanceMap): TransactionRowView {
  const tone: TransactionTone = item.impactType === 'INCOME' ? 'in' : 'out';
  const categoryId = item.categoryId;

  return {
    id: item.id,
    title: item.title,
    categoryLabel: item.categoryName ?? UNCATEGORIZED_LABEL,
    icon: categoryId
      ? resolveCategoryIcon(categoryId, iconForCategory(item.categoryCode ?? ''), appearance)
      : UNCATEGORIZED_ICON,
    color: categoryId ? resolveCategoryColor(categoryId, appearance) : GgastosColors.inkFaint,
    statusLabel: item.isSettled ? SETTLED_LABELS[item.impactType] : PENDING_LABEL,
    amount: signedAmount(item.amountCents, tone),
    tone,
    categoryId,
    impactType: item.impactType,
  };
}

// Groups the month's movements by day, keeping the order the server sent (newest first);
// movements with no date go last.
export function groupTransactionsByDay(
  items: MonthTransaction[],
  today: Date,
  appearance?: CategoryAppearanceMap
): TransactionDayGroup[] {
  const groups = new Map<string, TransactionDayGroup>();

  for (const item of items) {
    const key = item.date ?? NO_DATE_KEY;
    const group = groups.get(key) ?? {
      key,
      label: item.date ? dayLabel(item.date, today) : NO_DATE_LABEL,
      rows: [],
    };
    group.rows.push(toRow(item, appearance));
    groups.set(key, group);
  }

  const dated = [...groups.values()].filter((group) => group.key !== NO_DATE_KEY);
  const undated = groups.get(NO_DATE_KEY);
  return undated ? [...dated, undated] : dated;
}
