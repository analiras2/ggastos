import { StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { CategorizeIntro } from '@/features/statements/categorize-intro';

const ROWS_PER_GROUP = [2, 4];
const BAR_WIDTH = 122;
const TITLE_BAR_HEIGHT = 16;
const AMOUNT_BAR_HEIGHT = 8;
const ACTION_WIDTH = 99;
const ACTION_HEIGHT = 24;
const TOOLBAR_HEIGHT = 83;

function SkeletonRow() {
  return (
    <View style={styles.row}>
      <View style={styles.bars}>
        <View style={[styles.bar, { width: BAR_WIDTH, height: TITLE_BAR_HEIGHT }]} />
        <View style={[styles.bar, { width: BAR_WIDTH, height: AMOUNT_BAR_HEIGHT }]} />
      </View>
      <View style={[styles.bar, { width: ACTION_WIDTH, height: ACTION_HEIGHT }]} />
    </View>
  );
}

// Stands in for the list while the statements are imported and the items load.
export function CategorizeSkeleton() {
  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <CategorizeIntro message="Categorize seus lançamentos e acompanhe melhor seus gastos. Nas próximas importações, reconhecemos essas categorias automaticamente." />
        {ROWS_PER_GROUP.map((rowCount) => (
          <View key={rowCount} style={styles.group}>
            {Array.from({ length: rowCount }, (_, index) => (
              <SkeletonRow key={index} />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.toolbar} accessibilityLiveRegion="polite">
        <Text style={styles.status}>Sincronizando...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, padding: GgastosSpacing.space5, paddingTop: GgastosSpacing.space6, gap: GgastosSpacing.space6, overflow: 'hidden' },
  group: { gap: GgastosSpacing.space7, paddingBottom: GgastosSpacing.space6, borderBottomWidth: 1, borderBottomColor: GgastosColors.lineSofter },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bars: { gap: GgastosSpacing.space1 },
  bar: { backgroundColor: GgastosColors.skeleton },
  toolbar: {
    height: TOOLBAR_HEIGHT,
    alignItems: 'center',
    paddingTop: GgastosSpacing.space4,
    borderTopWidth: 1,
    borderTopColor: GgastosColors.lineSoft,
    backgroundColor: GgastosColors.bgBase,
  },
  status: { ...GgastosType.micro, color: GgastosColors.inkStrong },
});
