import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';
import { BANK_COLORS, BANK_NAMES } from '@/features/statements/statement-bank';
import { transactionTitle, type UncategorizedTransaction } from '@/features/statements/uncategorized-transaction';

const CHECKBOX_SIZE = 16;
const CHECKBOX_RADIUS = 5.5;
const CHECK_ICON_SIZE = 11;
const PILL_HEIGHT = 28;
const HIT_SLOP = 8;

type CategorizeRowProps = {
  transaction: UncategorizedTransaction;
  isSelectionMode: boolean;
  isSelected: boolean;
  onToggle: (transactionId: string) => void;
  onCategorize: (transaction: UncategorizedTransaction) => void;
};

function CategorizeRowComponent({ transaction, isSelectionMode, isSelected, onToggle, onCategorize }: CategorizeRowProps) {
  const title = transactionTitle(transaction);
  const amount = formatCurrencyCents(transaction.amountCents);
  const amountLabel = transaction.direction === 'CREDIT' ? `Crédito ${amount}` : amount;
  const handleToggle = useCallback(() => onToggle(transaction.id), [onToggle, transaction.id]);
  const handleCategorize = useCallback(() => onCategorize(transaction), [onCategorize, transaction]);

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole={isSelectionMode ? 'checkbox' : undefined}
        aria-checked={isSelectionMode ? isSelected : undefined}
        accessibilityLabel={isSelectionMode ? `${title}, ${amountLabel}` : undefined}
        disabled={!isSelectionMode}
        onPress={handleToggle}
        style={styles.item}
      >
        {isSelectionMode ? (
          <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
            {isSelected ? <Icon name="check" size={CHECK_ICON_SIZE} color={GgastosColors.onPrimary} /> : null}
          </View>
        ) : null}
        <View style={styles.info}>
          {transaction.bank ? (
            <Text style={[styles.bank, { color: BANK_COLORS[transaction.bank] }]}>{BANK_NAMES[transaction.bank]}</Text>
          ) : null}
          <Text numberOfLines={1} style={styles.title}>{title}</Text>
          <Text style={styles.amount}>{amountLabel}</Text>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Categorizar ${title}`} hitSlop={HIT_SLOP} onPress={handleCategorize} style={styles.pill}>
        <Text style={styles.pillLabel}>Categorizar</Text>
      </Pressable>
    </View>
  );
}

export const CategorizeRow = memo(CategorizeRowComponent);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space4, paddingVertical: GgastosSpacing.space2 },
  item: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space4 },
  checkbox: {
    width: CHECKBOX_SIZE,
    height: CHECKBOX_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CHECKBOX_RADIUS,
    backgroundColor: GgastosColors.controlSoft,
  },
  checkboxSelected: { backgroundColor: GgastosColors.progress },
  info: { flex: 1, gap: GgastosSpacing.space1 },
  bank: { ...GgastosType.label },
  title: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  amount: { ...GgastosType.bodySm, color: GgastosColors.inkSoft },
  pill: {
    height: PILL_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: GgastosSpacing.space3,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.controlSoft,
  },
  pillLabel: { ...GgastosType.bodyMd, color: GgastosColors.link },
});
