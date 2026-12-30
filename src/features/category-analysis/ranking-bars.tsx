import { StyleSheet, Text, View } from 'react-native';

import type { RankingBar } from '@/features/category-analysis/analysis-view';
import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const BAR_HEIGHT = 9;

type RankingBarsProps = { bars: RankingBar[]; color: string; softColor: string };

// The entries that weigh the most; the first one stands out.
export function RankingBars({ bars, color, softColor }: RankingBarsProps) {
  return (
    <View style={styles.list}>
      {bars.map((bar, index) => (
        <View key={bar.title} style={styles.row}>
          <View style={styles.texts}>
            <Text style={styles.title} numberOfLines={1}>{bar.title}</Text>
            <Text style={styles.value}>{bar.value}</Text>
          </View>
          <View style={[styles.bar, { width: `${bar.barPercent}%`, backgroundColor: index === 0 ? color : softColor }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: GgastosSpacing.space2 },
  row: { gap: GgastosSpacing.space1 },
  texts: { flexDirection: 'row', justifyContent: 'space-between', gap: GgastosSpacing.space3 },
  title: { ...GgastosType.label, flexShrink: 1, fontFamily: GgastosFonts.body, color: GgastosColors.inkStrong },
  value: { ...GgastosType.label, color: GgastosColors.inkStrong },
  bar: { height: BAR_HEIGHT, minWidth: BAR_HEIGHT, borderRadius: GgastosRadius.pill },
});
