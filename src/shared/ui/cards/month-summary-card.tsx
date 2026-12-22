import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { FlowArrow, type FlowDirection } from '@/shared/ui/core/flow-arrow';

type MonthSummaryCardProps = { income: string; expense: string; balance: string };

type SummaryColumn = { label: string; value: string; flow: FlowDirection | null };

// Entrada / Saída / Saldo mensal side by side, split by thin lines.
export function MonthSummaryCard({ income, expense, balance }: MonthSummaryCardProps) {
  const columns: SummaryColumn[] = [
    { label: 'Entrada', value: income, flow: 'in' },
    { label: 'Saída', value: expense, flow: 'out' },
    { label: 'Saldo mensal', value: balance, flow: null },
  ];

  return (
    <View style={styles.card}>
      {columns.map((column, index) => (
        <Fragment key={column.label}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.column}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{column.label}</Text>
              {column.flow ? <FlowArrow direction={column.flow} /> : null}
            </View>
            <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
              {column.value}
            </Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GgastosSpacing.space2,
    padding: GgastosSpacing.space4,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.bgSurface,
  },
  column: { flex: 1, gap: GgastosSpacing.space1 },
  divider: { alignSelf: 'stretch', width: StyleSheet.hairlineWidth, backgroundColor: GgastosColors.lineSoft },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space1 },
  label: { ...GgastosType.bodySm, color: GgastosColors.inkStrong },
  value: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
});
