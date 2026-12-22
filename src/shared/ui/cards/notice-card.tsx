import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

type NoticeCardProps = {
  title?: string | null;
  message: string;
  actionLabel?: string | null;
  onAction?: () => void;
};

// Black card with a short message and a white pill action ("Importar fatura", "Ajustar mês").
export function NoticeCard({ title, message, actionLabel, onAction }: NoticeCardProps) {
  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.texts}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        <Text style={styles.message}>{message}</Text>
      </View>
      {actionLabel ? (
        <Pressable accessibilityRole="button" onPress={onAction} style={styles.action}>
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GgastosSpacing.space4,
    padding: GgastosSpacing.space4,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.inkStrong,
  },
  texts: { flex: 1, gap: GgastosSpacing.space1 },
  title: { ...GgastosType.bodySm, fontFamily: GgastosFonts.bodyBold, color: GgastosColors.onPrimary },
  message: { ...GgastosType.bodySm, color: GgastosColors.onPrimary },
  action: {
    paddingVertical: GgastosSpacing.space1,
    paddingHorizontal: GgastosSpacing.space3,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.onPrimary,
  },
  actionLabel: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
});
