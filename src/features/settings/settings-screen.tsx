import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GgastosColors, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';
import { Icon } from '@/shared/ui/core/icon';
import { ChartViewToggle } from '@/shared/ui/forms/chart-view-toggle';
import { FLOATING_NAV_CONTENT_CLEARANCE } from '@/shared/ui/navigation/floating-nav-metrics';
import { ProfileHeader } from '@/features/settings/profile-header';
import { SettingsGroup, SettingsRow } from '@/features/settings/settings-group';
import { SettingsSheets } from '@/features/settings/settings-sheets';
import { useSettingsViewModel } from '@/features/settings/use-settings-view-model';

const SIGN_OUT_ICON_SIZE = 20;
const COMING_SOON = 'Em breve';

export function SettingsScreen() {
  const viewModel = useSettingsViewModel();
  const { setOpenSheet } = viewModel;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProfileHeader
          avatarId={viewModel.avatarId}
          initials={viewModel.initials}
          onPressAvatar={() => setOpenSheet('avatar')}
        />

        <SettingsGroup title="Seus dados">
          <SettingsRow title="Nome" subtitle={viewModel.name} onPress={() => setOpenSheet('name')} />
          <SettingsRow title="Email" subtitle={viewModel.email} />
        </SettingsGroup>

        <SettingsGroup title="Preferências">
          <SettingsRow title="Notificações" subtitle={COMING_SOON} isUnavailable />
          <SettingsRow title="Lembretes" subtitle={COMING_SOON} isUnavailable />
          <SettingsRow title="Carteira" subtitle={viewModel.walletLabel} onPress={() => setOpenSheet('wallet')} />
          <SettingsRow
            title="Gráfico padrão"
            subtitle="Como as estatísticas abrem"
            trailing={<ChartViewToggle value={viewModel.chartPreference} onChange={viewModel.setChartPreference} />}
          />
        </SettingsGroup>

        <SettingsGroup title="Configurações avançadas">
          <SettingsRow title="Excluir dados" onPress={() => setOpenSheet('delete-data')} />
          <SettingsRow
            title="Categorias"
            subtitle="Edite, exclua ou adicione"
            onPress={() => setOpenSheet('categories')}
          />
        </SettingsGroup>

        <Button
          fullWidth
          variant="ghost"
          disabled={viewModel.isSigningOut}
          icon={<Icon name="log-out" size={SIGN_OUT_ICON_SIZE} />}
          onPress={viewModel.handleSignOut}
        >
          {viewModel.isSigningOut ? 'Saindo...' : 'Sair'}
        </Button>
        {viewModel.signOutError ? <Text style={styles.error}>{viewModel.signOutError}</Text> : null}
      </ScrollView>

      <SettingsSheets viewModel={viewModel} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: GgastosColors.bgBase },
  content: {
    padding: GgastosSpacing.space4,
    paddingTop: GgastosSpacing.space6,
    paddingBottom: FLOATING_NAV_CONTENT_CLEARANCE,
    gap: GgastosSpacing.space4,
  },
  error: { ...GgastosType.bodySm, color: GgastosColors.expense, textAlign: 'center' },
});
