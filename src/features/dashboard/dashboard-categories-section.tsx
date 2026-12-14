import { StyleSheet, View } from 'react-native';

import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { UNCATEGORIZED_LABEL, type ImpactType } from '@/shared/contracts/finance';
import { CategoryCard } from '@/shared/ui/rows/category-card';
import type { FlowDirection } from '@/shared/ui/core/flow-arrow';
import { GgastosColors, GgastosSpacing } from '@/shared/theme/ggastos-theme';
import type { CategoryBudget } from '@/features/dashboard/dashboard-data';
import { uncategorizedCountLabel, type UncategorizedSummary } from '@/features/dashboard/uncategorized';

const FLOW_BY_IMPACT: Record<ImpactType, FlowDirection | null> = {
  INCOME: 'in',
  EXPENSE: 'out',
  INVESTMENT: 'out',
  TRANSFER: null,
};

type DashboardCategoriesSectionProps = {
  categories: CategoryBudget[];
  onOpenCategory: (category: CategoryBudget) => void;
  // Purchases with no category yet; they get their own card at the top so none is lost.
  uncategorized: UncategorizedSummary | null;
  onOpenUncategorized: () => void;
};

// A finished category shows only its total: "R$ 80,00 de R$ 80,00" would repeat the same number.
function isDone(category: CategoryBudget): boolean {
  return category.status !== null && category.status.value === null;
}

export function DashboardCategoriesSection({
  categories,
  onOpenCategory,
  uncategorized,
  onOpenUncategorized,
}: DashboardCategoriesSectionProps) {
  return (
    <View style={styles.list}>
      {uncategorized ? (
        <CategoryCard
          name={UNCATEGORIZED_LABEL}
          icon="circle"
          color={GgastosColors.inkFaint}
          actual={formatCurrencyCents(uncategorized.totalCents)}
          planned={null}
          flow="out"
          countLabel={uncategorizedCountLabel(uncategorized.count)}
          onPress={onOpenUncategorized}
        />
      ) : null}
      {categories.map((category) => (
        <CategoryCard
          key={`${category.categoryId}:${category.impactType}`}
          name={category.name}
          icon={category.icon}
          color={category.color}
          actual={category.actual}
          planned={isDone(category) ? null : category.planned}
          flow={FLOW_BY_IMPACT[category.impactType]}
          countLabel={category.entryCountLabel}
          progress={category.progress}
          isOverPlan={category.status?.tone === 'over'}
          onPress={() => onOpenCategory(category)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: GgastosSpacing.space2 },
});
