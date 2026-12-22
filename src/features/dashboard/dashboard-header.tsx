import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosType, GgastosSpacing } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';
import { UserAvatar } from '@/shared/ui/core/user-avatar';
import type { Greeting } from '@/features/dashboard/use-greeting';

const SEARCH_ICON_SIZE = 24;
const HIT_SLOP = 12;

type DashboardHeaderProps = { greeting: Greeting; onPressSearch: () => void };

// Avatar, "Bom dia, Nome" and the search button at the top of the home screen.
export function DashboardHeader({ greeting, onPressSearch }: DashboardHeaderProps) {
  return (
    <View style={styles.row}>
      <UserAvatar avatarId={greeting.avatarId} initials={greeting.initials} />
      <View style={styles.texts}>
        <Text style={styles.salutation}>{greeting.salutation}</Text>
        <Text style={styles.name} numberOfLines={1}>{greeting.name}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Buscar lançamentos" hitSlop={HIT_SLOP} onPress={onPressSearch}>
        <Icon name="search" size={SEARCH_ICON_SIZE} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space4 },
  texts: { flex: 1 },
  salutation: { ...GgastosType.bodySm, color: GgastosColors.inkStrong },
  name: { ...GgastosType.displaySm, color: GgastosColors.inkStrong },
});
