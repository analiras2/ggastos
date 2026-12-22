import { Image, StyleSheet } from 'react-native';

import { findAvatar } from '@/shared/ui/core/avatar-catalog';
import { InitialsAvatar } from '@/shared/ui/core/initials-avatar';

export const USER_AVATAR_SIZE = 80;

type UserAvatarProps = { avatarId: string | null; initials: string };

// The picture the person picked, or their initials while there is none.
export function UserAvatar({ avatarId, initials }: UserAvatarProps) {
  const avatar = findAvatar(avatarId);
  if (!avatar) {
    return <InitialsAvatar initials={initials} size={USER_AVATAR_SIZE} />;
  }
  return <Image source={{ uri: avatar.source }} style={styles.picture} accessibilityLabel={avatar.label} />;
}

const styles = StyleSheet.create({
  picture: { width: USER_AVATAR_SIZE, height: USER_AVATAR_SIZE, borderRadius: USER_AVATAR_SIZE / 2 },
});
