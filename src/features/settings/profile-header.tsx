import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosRadius, GgastosType } from '@/shared/theme/ggastos-theme';
import { findAvatar } from '@/shared/ui/core/avatar-catalog';
import { Icon } from '@/shared/ui/core/icon';
import { UserAvatar } from '@/shared/ui/core/user-avatar';

const EDIT_ICON_SIZE = 16;
const EDIT_BADGE_SIZE = 28;

type ProfileHeaderProps = { avatarId: string | null; initials: string; onPressAvatar: () => void };

// "Perfil" and the avatar; the pencil over it opens the avatar picker.
export function ProfileHeader({ avatarId, initials, onPressAvatar }: ProfileHeaderProps) {
  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" style={styles.title}>Perfil</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Trocar avatar" onPress={onPressAvatar}>
        <UserAvatar avatarId={avatarId} initials={initials} />
        <View style={[styles.overlay, findAvatar(avatarId) ? styles.overPicture : styles.besideInitials]}>
          <View style={styles.badge}>
            <Icon name="pencil" size={EDIT_ICON_SIZE} color={GgastosColors.onPrimary} />
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...GgastosType.displayLg, color: GgastosColors.inkStrong },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  overPicture: { alignItems: 'center', justifyContent: 'center' },
  // In the corner, so the pencil does not cover the initials.
  besideInitials: { alignItems: 'flex-end', justifyContent: 'flex-end' },
  // The dimmed circle keeps the white pencil readable over any picture.
  badge: {
    width: EDIT_BADGE_SIZE,
    height: EDIT_BADGE_SIZE,
    borderRadius: GgastosRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GgastosColors.backdrop,
  },
});
