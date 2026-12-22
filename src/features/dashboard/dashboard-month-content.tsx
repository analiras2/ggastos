import { StyleSheet, View } from 'react-native';

import { GgastosColors, GgastosSpacing } from '@/shared/theme/ggastos-theme';
import { SegmentedControl } from '@/shared/ui/forms/segmented-control';
import { DashboardCategoriesSection } from '@/features/dashboard/dashboard-categories-section';
import { DashboardTransactionsSection } from '@/features/dashboard/dashboard-transactions-section';
import type { DashboardViewModel } from '@/features/dashboard/dashboard-view-model-types';
import { DASHBOARD_TAB_OPTIONS, type DashboardTransactions } from '@/features/dashboard/use-dashboard-transactions';

type DashboardMonthContentProps = {
  viewModel: DashboardViewModel;
  transactions: DashboardTransactions;
};

// Below the month summary: the "Transações | Categorias" tabs and the chosen list.
export function DashboardMonthContent({ viewModel, transactions }: DashboardMonthContentProps) {
  return (
    <View style={styles.container}>
      <View style={styles.divider} />
      <SegmentedControl options={DASHBOARD_TAB_OPTIONS} value={transactions.tab} onChange={transactions.onChangeTab} />
      {transactions.tab === 'transactions' ? (
        <DashboardTransactionsSection
          groups={transactions.groups}
          isLoading={transactions.isLoading}
          isError={transactions.isError}
          onPressRow={transactions.onPressRow}
        />
      ) : (
        <DashboardCategoriesSection
          categories={viewModel.data.categories}
          onOpenCategory={viewModel.handleOpenCategory}
          uncategorized={viewModel.uncategorized}
          onOpenUncategorized={viewModel.handleOpenUncategorized}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: GgastosSpacing.space4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: GgastosColors.lineSoft },
});
