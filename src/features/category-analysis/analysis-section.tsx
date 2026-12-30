import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Sentence } from '@/features/category-analysis/analysis-view';
import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

// One finding: the sentence that tells it and the chart that shows it.
export function AnalysisSection({ sentence, children }: { sentence: Sentence; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sentence}>
        {sentence.map((segment, index) => (
          <Text key={`${index}-${segment.text}`} style={segment.isStrong ? styles.strong : null}>{segment.text}</Text>
        ))}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: GgastosSpacing.space6,
    paddingTop: GgastosSpacing.space6,
    borderTopWidth: 1,
    borderTopColor: GgastosColors.lineSofter,
  },
  sentence: { ...GgastosType.bodyLg, color: GgastosColors.inkStrong },
  strong: { fontFamily: GgastosFonts.bodyBold },
});
