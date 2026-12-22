import { useAuth } from '@/features/auth';
import { accountAvatarId, accountName, nameInitials } from '@/shared/lib/account-name';
import { greetingForHour } from '@/features/dashboard/greeting';

export type Greeting = { salutation: string; name: string; initials: string; avatarId: string | null };

export function useGreeting(): Greeting {
  const { session } = useAuth();
  const name = accountName(session?.user);

  return {
    salutation: `${greetingForHour(new Date().getHours())},`,
    name,
    initials: nameInitials(name),
    avatarId: accountAvatarId(session?.user),
  };
}
