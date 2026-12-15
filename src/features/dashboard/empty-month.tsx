import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import emptyMonthIllustration from '@/assets/illustrations/empty-month.png';
import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const ILLUSTRATION_SIZE = 200;

type EmptyMonthProps = { onImportStatement: () => void; onAddEntry: () => void };

// Shown when the month has nothing yet: an illustration and the two ways to start.
export function EmptyMonth({ onImportStatement, onAddEntry }: EmptyMonthProps) {
  return (
    <View style={styles.container}>
      <View style={styles.texts}>
        <Image
          source={{ uri: emptyMonthIllustration }}
          style={styles.illustration}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
        <Text style={styles.title}>Mês sem lançamentos</Text>
        <Text style={styles.description}>Ainda não existem lançamentos para este mês</Text>
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={onImportStatement} style={styles.secondary}>
          <Text style={styles.secondaryLabel}>Importar fatura</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onAddEntry} style={styles.primary}>
          <Text style={styles.primaryLabel}>+ Novo lançamento</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: GgastosSpacing.space7, paddingVertical: GgastosSpacing.space6 },
  texts: { alignItems: 'center', gap: GgastosSpacing.space2 },
  illustration: { width: ILLUSTRATION_SIZE, height: ILLUSTRATION_SIZE },
  title: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  description: { ...GgastosType.bodyMd, color: GgastosColors.inkSoft, textAlign: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', gap: GgastosSpacing.space2 },
  secondary: { flex: 1, alignItems: 'center', paddingVertical: GgastosSpacing.space3 },
  secondaryLabel: { ...GgastosType.bodyLg, color: GgastosColors.inkStrong },
  primary: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: GgastosSpacing.space3,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.inkStrong,
  },
  primaryLabel: { ...GgastosType.bodyLg, color: GgastosColors.onPrimary },
});
