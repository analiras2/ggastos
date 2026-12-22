import { StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosType } from '@/shared/theme/ggastos-theme';

const DEFAULT_AVATAR_SIZE = 80;

type InitialsAvatarProps = { initials: string; size?: number };

// Round avatar with the person's initials, used until profile photos exist.
export function InitialsAvatar({ initials, size = DEFAULT_AVATAR_SIZE }: InitialsAvatarProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Text style={styles.initials}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', backgroundColor: GgastosColors.bgSurface },
  initials: { ...GgastosType.displayMd, color: GgastosColors.inkStrong },
});
