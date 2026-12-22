import { Pressable, StyleSheet, Text, View } from 'react-native';

import { countLabel } from '@/shared/lib/counts';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';

const BUTTON_HEIGHT = 50;
const CANCEL_WIDTH = 108;

type CategorizeSelectionFooterProps = {
  selectedCount: number;
  selectedTotalCents: number;
  onCancel: () => void;
  onCategorize: () => void;
};

export function CategorizeSelectionFooter({ selectedCount, selectedTotalCents, onCancel, onCategorize }: CategorizeSelectionFooterProps) {
  return (
    <View style={styles.footer}>
      <View style={styles.summary}>
        <Text style={styles.count}>{countLabel(selectedCount, 'lançamento selecionado', 'lançamentos selecionados')}</Text>
        <Text style={[styles.count, styles.total]}>{formatCurrencyCents(selectedTotalCents)}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}>
          <Text style={styles.cancelLabel}>Cancelar</Text>
        </Pressable>
        <Button disabled={selectedCount === 0} onPress={onCategorize} style={styles.categorize}>
          Categorizar
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { gap: GgastosSpacing.space4, padding: GgastosSpacing.space5, backgroundColor: GgastosColors.bgBase },
  summary: { flexDirection: 'row', justifyContent: 'space-between' },
  count: { ...GgastosType.bodySm, color: GgastosColors.inkStrong },
  total: { fontFamily: GgastosFonts.bodySemibold },
  actions: { flexDirection: 'row', gap: GgastosSpacing.space4 },
  cancel: { width: CANCEL_WIDTH, height: BUTTON_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  cancelLabel: { ...GgastosType.bodyLg, color: GgastosColors.link },
  categorize: { flex: 1, height: BUTTON_HEIGHT },
});
