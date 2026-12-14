import { StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { TransactionListRow } from '@/shared/ui/rows/transaction-list-row';
import type { TransactionDayGroup, TransactionRowView } from '@/features/dashboard/format-transactions';

type DashboardTransactionsSectionProps = {
  groups: TransactionDayGroup[];
  isLoading: boolean;
  isError: boolean;
  onPressRow: (row: TransactionRowView) => void;
};

// The month's movements, under a "Hoje", "Ontem" or date heading.
export function DashboardTransactionsSection({ groups, isLoading, isError, onPressRow }: DashboardTransactionsSectionProps) {
  if (isLoading) {
    return <Text style={styles.status}>Carregando as transações...</Text>;
  }
  if (isError) {
    return <Text style={styles.status}>Não foi possível carregar as transações.</Text>;
  }
  if (groups.length === 0) {
    return <Text style={styles.status}>Nenhuma transação neste mês.</Text>;
  }

  return (
    <View style={styles.list}>
      {groups.map((group) => (
        <View key={group.key} style={styles.group}>
          <Text style={styles.dayLabel}>{group.label}</Text>
          <View style={styles.rows}>
            {group.rows.map((row) => (
              <TransactionListRow
                key={row.id}
                title={row.title}
                categoryLabel={row.categoryLabel}
                icon={row.icon}
                color={row.color}
                statusLabel={row.statusLabel}
                amount={row.amount}
                tone={row.tone}
                onPress={() => onPressRow(row)}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: GgastosSpacing.space4 },
  group: { gap: GgastosSpacing.space3 },
  rows: { gap: GgastosSpacing.space2 },
  dayLabel: { ...GgastosType.label, fontFamily: GgastosFonts.body, color: GgastosColors.inkFaint },
  status: { ...GgastosType.bodyMd, color: GgastosColors.inkFaint, textAlign: 'center' },
});
