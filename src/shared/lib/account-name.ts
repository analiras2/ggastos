type AccountUser = {
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

const NAME_KEYS = ['display_name', 'full_name', 'name'] as const;
const FALLBACK_NAME = 'Sem nome';

// The name saved with the account, or the part of the e-mail before the "@" when there is none.
export function accountName(user: AccountUser | null | undefined): string {
  for (const key of NAME_KEYS) {
    const value = user?.user_metadata?.[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  const emailName = user?.email?.split('@')[0]?.trim();
  return emailName ? emailName : FALLBACK_NAME;
}

// "Ana Lira" -> "Ana". Used for greetings.
export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

const MAX_INITIALS = 2;

// "Maria Eduarda Souza" -> "MS": first and last name, shown in place of a profile photo.
export function nameInitials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter((word) => word.length > 0);
  const picked = words.length > MAX_INITIALS ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word.charAt(0).toUpperCase()).join('');
}

// Id of the avatar saved with the account (see `avatar-catalog.ts`), when one was picked.
export function accountAvatarId(user: AccountUser | null | undefined): string | null {
  const value = user?.user_metadata?.avatar_id;
  return typeof value === 'string' ? value : null;
}
