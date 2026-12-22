import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';
import { AddFabIcon } from '@/shared/ui/navigation/add-fab-icon';
import { TABS_AFTER_ADD, TABS_BEFORE_ADD, type BottomTabKey, type TabItem } from '@/shared/ui/navigation/bottom-tab-items';
import {
  FLOATING_NAV_FAB_RAISE,
  FLOATING_NAV_FAB_SIZE,
  FLOATING_NAV_HEIGHT,
} from '@/shared/ui/navigation/floating-nav-metrics';

const ADD_SLOT_WIDTH = 72;
const TAB_ICON_SIZE = 24;
const NAV_TOP_RADIUS = 20;
const BADGE_SIZE = 16;
const BADGE_OFFSET_TOP = 6;
const BADGE_OFFSET_RIGHT = 14;

type BottomTabBarProps = {
  active: BottomTabKey;
  onChange: (key: BottomTabKey) => void;
  // Overrides a tab's label while it is active (the "Mês" tab shows the open month, e.g. "Dez").
  activeLabels?: Partial<Record<BottomTabKey, string>>;
  badge?: number;
  isAddOpen: boolean;
  onPressAdd: () => void;
};

// White navigation docked to the bottom: the active tab is black with its label, the others gray
// icons only, and the "add" button raised in the middle.
export function BottomTabBar({ active, onChange, activeLabels, badge, isAddOpen, onPressAdd }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const renderTab = (tab: TabItem) => {
    const isActive = tab.key === active;
    return (
      <Pressable
        key={tab.key}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: isActive }}
        onPress={() => onChange(tab.key)}
        style={styles.tab}
      >
        <Icon name={tab.icon} size={TAB_ICON_SIZE} color={isActive ? GgastosColors.inkStrong : GgastosColors.inkFaint} />
        {tab.key === 'plano' && !!badge && badge > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeLabel}>{badge}</Text>
          </View>
        ) : null}
        {isActive ? <Text style={styles.label}>{activeLabels?.[tab.key] ?? tab.label}</Text> : null}
      </Pressable>
    );
  };

  return (
    <View pointerEvents="box-none" style={styles.anchor}>
      <View style={[styles.nav, { paddingBottom: insets.bottom }]}>
        {TABS_BEFORE_ADD.map(renderTab)}
        <View style={styles.addSlot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isAddOpen ? 'Fechar menu' : 'Adicionar'}
            onPress={onPressAdd}
            style={styles.fab}
          >
            <AddFabIcon isOpen={isAddOpen} />
          </Pressable>
        </View>
        {TABS_AFTER_ADD.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  nav: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: GgastosSpacing.space4,
    borderTopLeftRadius: NAV_TOP_RADIUS,
    borderTopRightRadius: NAV_TOP_RADIUS,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: GgastosColors.lineSofter,
    backgroundColor: GgastosColors.bgSurfaceRaised,
  },
  tab: {
    flex: 1,
    height: FLOATING_NAV_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSlot: { width: ADD_SLOT_WIDTH, height: FLOATING_NAV_HEIGHT, alignItems: 'center' },
  fab: {
    position: 'absolute',
    top: -FLOATING_NAV_FAB_RAISE,
    width: FLOATING_NAV_FAB_SIZE,
    height: FLOATING_NAV_FAB_SIZE,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: BADGE_OFFSET_TOP,
    right: BADGE_OFFSET_RIGHT,
    minWidth: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.warning,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: GgastosSpacing.space1,
  },
  badgeLabel: { ...GgastosType.micro, color: GgastosColors.onPrimary },
  label: { ...GgastosType.bodySm, fontFamily: GgastosType.label.fontFamily, color: GgastosColors.inkStrong },
});
