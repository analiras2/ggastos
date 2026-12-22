import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { categoryIconColor } from '@/shared/theme/category-colors';
import { CategoryIcon } from '@/shared/ui/core/category-icon';
import { FlowArrow, type FlowDirection } from '@/shared/ui/core/flow-arrow';

const ICON_BADGE_SIZE = 40;
const ICON_SIZE = 24;
const PROGRESS_HEIGHT = 6;
const FULL_PERCENT = 100;

type CategoryCardProps = {
  name: string;
  icon: string;
  color: string;
  // Amount already paid or received.
  actual: string;
  // Planned amount; null when nothing was planned, so only the actual amount shows.
  planned: string | null;
  // Money coming in (income) or going out (expense, investment); null for neither.
  flow: FlowDirection | null;
  // "4 lançamentos", on the right of the name.
  countLabel: string | null;
  // 0-100 against the plan; no bar when undefined.
  progress?: number;
  isOverPlan?: boolean;
  onPress?: () => void;
};

// A category of the month: icon, name, "actual de planned" and a progress bar.
export function CategoryCard({ name, icon, color, actual, planned, flow, countLabel, progress, isOverPlan, onPress }: CategoryCardProps) {
  const amountLabel = planned ? `${actual} de ${planned}` : actual;

  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={`${name}, ${amountLabel}`} onPress={onPress} style={styles.card}>
      <View style={styles.topRow}>
        <View style={[styles.iconBadge, { backgroundColor: color }]}>
          <CategoryIcon name={icon} size={ICON_SIZE} color={categoryIconColor(color)} />
        </View>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            {countLabel ? <Text style={styles.count}>{countLabel}</Text> : null}
          </View>
          <View style={styles.amountRow}>
            {planned ? <Text style={styles.actual}>{`${actual} de`}</Text> : null}
            <Text style={styles.total}>{planned ?? actual}</Text>
            {flow ? <FlowArrow direction={flow} /> : null}
          </View>
        </View>
      </View>
      {typeof progress === 'number' ? (
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(FULL_PERCENT, Math.max(0, progress))}%` },
              isOverPlan ? styles.progressOver : null,
            ]}
          />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: GgastosSpacing.space4,
    paddingTop: GgastosSpacing.space4,
    paddingBottom: GgastosSpacing.space3,
    paddingHorizontal: GgastosSpacing.space4,
    borderRadius: GgastosRadius.xs,
    borderWidth: 1,
    borderColor: GgastosColors.lineSoft,
    backgroundColor: GgastosColors.bgSurfaceRaised,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space4 },
  iconBadge: {
    width: ICON_BADGE_SIZE,
    height: ICON_BADGE_SIZE,
    borderRadius: ICON_BADGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, gap: GgastosSpacing.space1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: GgastosSpacing.space2 },
  name: { ...GgastosType.bodyLg, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong, flexShrink: 1 },
  count: { ...GgastosType.micro, color: GgastosColors.inkSoft },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space1 },
  actual: { ...GgastosType.label, fontFamily: GgastosFonts.body, color: GgastosColors.inkStrong },
  total: { ...GgastosType.bodySm, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  progressTrack: {
    height: PROGRESS_HEIGHT,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.lineSofter,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: GgastosRadius.pill, backgroundColor: GgastosColors.inkStrong },
  progressOver: { backgroundColor: GgastosColors.expense },
});
