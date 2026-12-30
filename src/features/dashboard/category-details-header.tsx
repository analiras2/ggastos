import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DetailsCategory } from '@/features/dashboard/dashboard-view-model-types';
import { categoryColorOnWhite, categoryIconColor } from '@/shared/theme/category-colors';
import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { CategoryIcon } from '@/shared/ui/core/category-icon';
import { Icon } from '@/shared/ui/core/icon';

const ICON_SIZE = 24;
const HIT_SLOP = 10;

type CategoryDetailsHeaderProps = {
  category: DetailsCategory;
  // Left out for the default categories, which cannot be edited.
  onEdit?: () => void;
  onOpenAnalysis?: () => void;
  onClose: () => void;
};

// The entry type and the category, over the category's color.
export function CategoryDetailsHeader({ category, onEdit, onOpenAnalysis, onClose }: CategoryDetailsHeaderProps) {
  const inkColor = categoryIconColor(category.color);

  return (
    <View style={[styles.header, { backgroundColor: category.color }]}>
      <View style={styles.row}>
        <Text style={[styles.title, { color: inkColor }]}>{category.typeLabel}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={HIT_SLOP} onPress={onClose}>
          <Icon name="x" size={ICON_SIZE} color={inkColor} />
        </Pressable>
      </View>
      <View style={styles.row}>
        <View style={styles.category}>
          <View style={styles.badge}>
            <CategoryIcon name={category.icon} size={ICON_SIZE} color={categoryColorOnWhite(category.color)} />
          </View>
          <Text style={[styles.title, styles.name, { color: inkColor }]} numberOfLines={1}>{category.name}</Text>
        </View>
        {onOpenAnalysis ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Ver análise da categoria" hitSlop={HIT_SLOP} onPress={onOpenAnalysis}>
            <Icon name="chart-square" size={ICON_SIZE} color={inkColor} />
          </Pressable>
        ) : null}
        {onEdit ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Editar categoria" hitSlop={HIT_SLOP} onPress={onEdit}>
            <Icon name="more-vertical" size={ICON_SIZE} color={inkColor} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: GgastosSpacing.space7,
    paddingHorizontal: GgastosSpacing.space4,
    paddingTop: GgastosSpacing.space6,
    paddingBottom: GgastosSpacing.space5,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: GgastosSpacing.space6 },
  category: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space4 },
  badge: { padding: GgastosSpacing.space2, borderRadius: GgastosRadius.pill, backgroundColor: GgastosColors.bgBase },
  title: { ...GgastosType.displaySm },
  name: { flexShrink: 1 },
});
