import { useCallback, useState } from 'react';

import { signOut, useAuth } from '@/features/auth';
import { useChartPreference } from '@/shared/lib/chart-preference';
import { accountAvatarId, accountName, nameInitials } from '@/shared/lib/account-name';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { useWallet } from '@/features/wallet';

// The sheets the profile can open, one at a time.
export type SettingsSheet = 'avatar' | 'name' | 'wallet' | 'categories' | 'delete-data';

// Who is signed in, the wallet, which sheet is open, the sign-out action and the chart the statistics open with.
export function useSettingsViewModel() {
  const { session } = useAuth();
  const [chartPreference, setChartPreference] = useChartPreference();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [openSheet, setOpenSheet] = useState<SettingsSheet | null>(null);
  const walletQuery = useWallet();
  const isWalletConfigured = walletQuery.data?.isConfigured ?? false;
  const balanceCents = walletQuery.data?.balanceCents ?? 0;

  const handleSignOut = useCallback(async () => {
    setSignOutError(null);
    setIsSigningOut(true);
    try {
      await signOut();
    } catch {
      setSignOutError('Não foi possível sair. Tente de novo.');
      setIsSigningOut(false);
    }
  }, []);

  const closeSheet = useCallback(() => setOpenSheet(null), []);
  const name = accountName(session?.user);

  return {
    name,
    initials: nameInitials(name),
    avatarId: accountAvatarId(session?.user),
    email: session?.user.email ?? 'Sem e-mail',
    chartPreference,
    setChartPreference,
    isSigningOut,
    signOutError,
    handleSignOut,
    isWalletConfigured,
    balanceCents,
    walletLabel: isWalletConfigured ? formatCurrencyCents(balanceCents) : 'Informar saldo atual',
    openSheet,
    setOpenSheet,
    closeSheet,
  };
}
