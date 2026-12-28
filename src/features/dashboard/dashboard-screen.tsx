import type { Dispatch, SetStateAction } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GgastosColors, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { MonthTitleHeader } from '@/shared/ui/navigation/month-title-header';
import { FLOATING_NAV_CONTENT_CLEARANCE } from '@/shared/ui/navigation/floating-nav-metrics';
import { MonthSummaryCard } from '@/shared/ui/cards/month-summary-card';
import { NoticeCard } from '@/shared/ui/cards/notice-card';
import { PromptSheet } from '@/shared/ui/cards/prompt-sheet';
import statementPromptIllustration from '@/assets/illustrations/statement-prompt.png';
import { DashboardHeader } from '@/features/dashboard/dashboard-header';
import { DashboardMonthContent } from '@/features/dashboard/dashboard-month-content';
import { DashboardSheets } from '@/features/dashboard/dashboard-sheets';
import { EmptyMonth } from '@/features/dashboard/empty-month';
import { useDashboardNotice } from '@/features/dashboard/use-dashboard-notice';
import { useDashboardTransactions } from '@/features/dashboard/use-dashboard-transactions';
import { useStatementPrompt } from '@/features/dashboard/use-statement-prompt';
import { useDashboardViewModel } from '@/features/dashboard/use-dashboard-view-model';
import { useGreeting } from '@/features/dashboard/use-greeting';

type DashboardScreenProps = {
  monthKey: string;
  onChangeMonth: Dispatch<SetStateAction<string>>;
};

export function DashboardScreen({ monthKey, onChangeMonth }: DashboardScreenProps) {
  const viewModel = useDashboardViewModel(monthKey, onChangeMonth);
  const greeting = useGreeting();
  const notice = useDashboardNotice(viewModel);
  const { data, loadStatus } = viewModel;
  const isEmpty = loadStatus === 'ready' && data.categories.length === 0 && !viewModel.uncategorized;
  const transactions = useDashboardTransactions(viewModel);
  const statementPrompt = useStatementPrompt(
    viewModel,
    !isEmpty,
    transactions.lastImportAt,
    !transactions.isLoading && !transactions.isError
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <DashboardHeader greeting={greeting} onPressSearch={viewModel.handleOpenSearch} />

        {notice ? (
          <NoticeCard title={notice.title} message={notice.message} actionLabel={notice.actionLabel} onAction={notice.onAction} />
        ) : null}

        <MonthTitleHeader
          monthKey={viewModel.monthKey}
          onSelectMonth={viewModel.handleSelectMonth}
          onPressMonth={viewModel.isCurrentMonth ? undefined : viewModel.handleGoToCurrentMonth}
        />

        <MonthSummaryCard income={data.summary.income} expense={data.summary.expense} balance={data.summary.balance} />

        {loadStatus === 'loading' ? <Text style={styles.status}>Carregando o mês...</Text> : null}
        {loadStatus === 'error' ? <Text style={styles.status}>Não foi possível carregar os dados do mês.</Text> : null}

        {isEmpty ? (
          <EmptyMonth onImportStatement={viewModel.handleOpenStatementImport} onAddEntry={viewModel.handleAddPlan} />
        ) : loadStatus === 'ready' ? (
          <DashboardMonthContent viewModel={viewModel} transactions={transactions} />
        ) : null}
      </ScrollView>

      <DashboardSheets viewModel={viewModel} />
      {statementPrompt.prompt ? (
        <PromptSheet
          visible
          illustration={statementPromptIllustration}
          title={statementPrompt.prompt.title}
          message={statementPrompt.prompt.message}
          highlight={statementPrompt.prompt.highlight}
          actionLabel="+ Importar fatura"
          onAction={statementPrompt.onImport}
          onClose={statementPrompt.onDismiss}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: GgastosColors.bgBase },
  content: {
    paddingTop: GgastosSpacing.space6,
    paddingHorizontal: GgastosSpacing.space4,
    paddingBottom: FLOATING_NAV_CONTENT_CLEARANCE,
    gap: GgastosSpacing.space4,
  },
  status: { ...GgastosType.bodyMd, color: GgastosColors.inkFaint, textAlign: 'center' },
});
