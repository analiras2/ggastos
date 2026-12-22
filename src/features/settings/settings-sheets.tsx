import { WalletBalanceSheet } from '@/features/wallet';
import { AvatarPickerSheet } from '@/features/settings/avatar-picker-sheet';
import { CategoryManagementSheet } from '@/features/settings/category-management-sheet';
import { DeleteDataSheet } from '@/features/settings/delete-data-sheet';
import { EditNameSheet } from '@/features/settings/edit-name-sheet';
import type { useSettingsViewModel } from '@/features/settings/use-settings-view-model';

type SettingsSheetsProps = { viewModel: ReturnType<typeof useSettingsViewModel> };

// Every sheet the profile opens.
export function SettingsSheets({ viewModel }: SettingsSheetsProps) {
  const { openSheet, closeSheet } = viewModel;
  return (
    <>
      <AvatarPickerSheet visible={openSheet === 'avatar'} currentAvatarId={viewModel.avatarId} onClose={closeSheet} />
      <EditNameSheet visible={openSheet === 'name'} currentName={viewModel.name} onClose={closeSheet} />
      <WalletBalanceSheet
        visible={openSheet === 'wallet'}
        mode={viewModel.isWalletConfigured ? 'adjust' : 'setup'}
        currentCents={viewModel.balanceCents}
        onClose={closeSheet}
        onDone={closeSheet}
      />
      <CategoryManagementSheet visible={openSheet === 'categories'} onClose={closeSheet} />
      <DeleteDataSheet visible={openSheet === 'delete-data'} onClose={closeSheet} />
    </>
  );
}
