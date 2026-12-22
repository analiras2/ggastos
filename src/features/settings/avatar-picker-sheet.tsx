import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { AVATAR_OPTIONS } from '@/shared/ui/core/avatar-catalog';
import { Button } from '@/shared/ui/core/button';
import { SheetModal } from '@/shared/ui/core/sheet-modal';
import { useAvatarPickerViewModel } from '@/features/settings/use-avatar-picker-view-model';

const AVATAR_SIZE = 74;
const RING_WIDTH = 3;
const CELL_SIZE = AVATAR_SIZE + RING_WIDTH * 2;
const COLUMN_COUNT = 4;
const GRID_MAX_WIDTH = CELL_SIZE * COLUMN_COUNT + GgastosSpacing.space4 * (COLUMN_COUNT - 1);

type AvatarPickerSheetProps = { visible: boolean; currentAvatarId: string | null; onClose: () => void };

// The picker is mounted only while open, so it always starts from the saved avatar.
export function AvatarPickerSheet({ visible, currentAvatarId, onClose }: AvatarPickerSheetProps) {
  return (
    <SheetModal visible={visible} title="Avatar" onClose={onClose}>
      {visible ? <AvatarPicker currentAvatarId={currentAvatarId} onClose={onClose} /> : null}
    </SheetModal>
  );
}

function AvatarPicker({ currentAvatarId, onClose }: Omit<AvatarPickerSheetProps, 'visible'>) {
  const viewModel = useAvatarPickerViewModel(currentAvatarId, onClose);

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View accessibilityRole="radiogroup" style={styles.grid}>
          {AVATAR_OPTIONS.map((option) => {
            const isSelected = option.id === viewModel.selectedId;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="radio"
                accessibilityLabel={option.label}
                accessibilityState={{ checked: isSelected }}
                onPress={() => viewModel.setSelectedId(option.id)}
                style={[styles.cell, isSelected && styles.cellSelected]}
              >
                <Image source={{ uri: option.source }} style={styles.picture} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        {viewModel.errorMessage ? <Text style={styles.error}>{viewModel.errorMessage}</Text> : null}
        <Button fullWidth disabled={!viewModel.canSave} onPress={viewModel.handleSave}>
          {viewModel.isSaving ? 'Salvando...' : 'Salvar'}
        </Button>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { alignItems: 'center', padding: GgastosSpacing.space3 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: GgastosSpacing.space4,
    maxWidth: GRID_MAX_WIDTH,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: GgastosRadius.pill,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent',
  },
  cellSelected: { borderColor: GgastosColors.selection },
  picture: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  footer: { padding: GgastosSpacing.space4, gap: GgastosSpacing.space3 },
  error: { ...GgastosType.bodySm, color: GgastosColors.expense, textAlign: 'center' },
});
