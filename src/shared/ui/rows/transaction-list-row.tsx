import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { categoryIconColor } from '@/shared/theme/category-colors';
import { CategoryIcon } from '@/shared/ui/core/category-icon';

const ICON_SIZE = 24;
const ICON_PADDING = 8;

export type TransactionListTone = 'in' | 'out';

type TransactionListRowProps = {
  title: string;
  categoryLabel: string;
  icon: string;
  color: string;
  // "Valor pago", "Valor recebido", "Valor pendente".
  statusLabel: string;
  // Already signed, e.g. "-R$ 32,03".
  amount: string;
  tone: TransactionListTone;
  onPress?: () => void;
};

// One movement of the month: category icon, title and category, then status and amount.
export function TransactionListRow({ title, categoryLabel, icon, color, statusLabel, amount, tone, onPress }: TransactionListRowProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}, ${categoryLabel}, ${statusLabel} ${amount}`}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.main}>
        <View style={[styles.iconBadge, { backgroundColor: color }]}>
          <CategoryIcon name={icon} size={ICON_SIZE} color={categoryIconColor(color)} />
        </View>
        <View style={styles.texts}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <Text style={styles.category} numberOfLines={1}>{categoryLabel}</Text>
        </View>
      </View>
      <View style={styles.amounts}>
        <Text style={styles.status}>{statusLabel}</Text>
        <Text style={[styles.amount, tone === 'in' ? styles.amountIn : styles.amountOut]}>{amount}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: GgastosSpacing.space3,
    paddingVertical: GgastosSpacing.space2,
    borderRadius: GgastosRadius.xs,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space4 },
  iconBadge: { padding: ICON_PADDING, borderRadius: GgastosRadius.pill },
  texts: { flex: 1, gap: GgastosSpacing.space1 },
  title: { ...GgastosType.bodyLg, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  category: { ...GgastosType.bodySm, color: GgastosColors.inkSoft },
  amounts: { alignItems: 'flex-end', gap: GgastosSpacing.space1 },
  status: { ...GgastosType.bodySm, color: GgastosColors.inkSoft },
  amount: { ...GgastosType.bodyLg, fontFamily: GgastosFonts.bodySemibold },
  amountIn: { color: GgastosColors.income },
  amountOut: { color: GgastosColors.expense },
});
