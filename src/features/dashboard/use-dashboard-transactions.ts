import { useCallback, useMemo, useState } from 'react';

import { useCategoryAppearance } from '@/features/categories';
import type { DashboardViewModel } from '@/features/dashboard/dashboard-view-model-types';
import {
  groupTransactionsByDay,
  type TransactionDayGroup,
  type TransactionRowView,
} from '@/features/dashboard/format-transactions';
import { useMonthTransactions } from '@/features/dashboard/use-month-transactions';

export type DashboardTab = 'transactions' | 'categories';

export const DASHBOARD_TAB_OPTIONS: { value: DashboardTab; label: string }[] = [
  { value: 'transactions', label: 'Transações' },
  { value: 'categories', label: 'Categorias' },
];

export type DashboardTransactions = {
  tab: DashboardTab;
  onChangeTab: (tab: DashboardTab) => void;
  groups: TransactionDayGroup[];
  isLoading: boolean;
  isError: boolean;
  lastImportAt: string | null;
  onPressRow: (row: TransactionRowView) => void;
};

// The "Transações | Categorias" tabs of the month and the movements grouped by day.
export function useDashboardTransactions(viewModel: DashboardViewModel): DashboardTransactions {
  const [tab, setTab] = useState<DashboardTab>('transactions');
  const query = useMonthTransactions(viewModel.monthKey, viewModel.loadStatus === 'ready');
  const appearanceQuery = useCategoryAppearance();
  const { data, handleOpenCategory, handleOpenUncategorized } = viewModel;

  const groups = useMemo(
    () => (query.data ? groupTransactionsByDay(query.data.items, new Date(), appearanceQuery.data) : []),
    [query.data, appearanceQuery.data]
  );

  // A movement opens its category, where it can be confirmed, edited or removed.
  const onPressRow = useCallback(
    (row: TransactionRowView) => {
      if (row.categoryId === null) {
        handleOpenUncategorized();
        return;
      }
      const category = data.categories.find(
        (candidate) => candidate.categoryId === row.categoryId && candidate.impactType === row.impactType
      );
      if (category) {
        handleOpenCategory(category);
      }
    },
    [data.categories, handleOpenCategory, handleOpenUncategorized]
  );

  return {
    tab,
    onChangeTab: setTab,
    groups,
    isLoading: query.isLoading,
    isError: query.isError,
    lastImportAt: query.data?.lastImportAt ?? null,
    onPressRow,
  };
}
