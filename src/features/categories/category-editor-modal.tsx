import { Modal, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/shared/ui/core/button';
import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { CategoryAppearancePicker } from '@/features/categories/category-appearance-picker';
import type { CategoryEditor } from '@/features/categories/use-category-editor';

export function CategoryEditorModal({ editor }: { editor: CategoryEditor }) {
  const { editingCategory, editingName, isSaving } = editor;
  const isActive = editingCategory?.isActive;

  return (
    <Modal visible={editingCategory !== null} transparent animationType="fade" onRequestClose={editor.closeEditor}>
      <ScrollView contentContainerStyle={styles.overlay} style={styles.overlayScroll}>
        <View style={styles.editor}>
          <Text style={styles.title}>Editar categoria</Text>
          <TextInput style={styles.input} value={editingName} onChangeText={editor.setEditingName} autoFocus />
          <CategoryAppearancePicker
            name={editingName}
            icon={editor.editingIcon}
            color={editor.editingColor}
            onChangeIcon={editor.setEditingIcon}
            onChangeColor={editor.setEditingColor}
          />
          <Text style={styles.helper}>Ocultar mantém os lançamentos já classificados no histórico.</Text>
          {editor.actionErrorMessage ? <Text style={styles.error}>{editor.actionErrorMessage}</Text> : null}
          <Button fullWidth disabled={isSaving || !editingName.trim()} onPress={editor.save}>
            {isSaving ? 'Salvando...' : 'Salvar'}
          </Button>
          <Button
            fullWidth
            variant={isActive ? 'danger' : 'secondary'}
            disabled={isSaving}
            onPress={editor.toggleVisibility}
          >
            {isActive ? 'Ocultar categoria' : 'Exibir novamente'}
          </Button>
          <Button fullWidth variant="ghost" onPress={editor.closeEditor}>
            Cancelar
          </Button>
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayScroll: { flex: 1, backgroundColor: GgastosColors.backdrop },
  overlay: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: GgastosSpacing.space5,
    backgroundColor: GgastosColors.backdrop,
  },
  editor: {
    gap: GgastosSpacing.space3,
    borderRadius: GgastosRadius.lg,
    padding: GgastosSpacing.space5,
    backgroundColor: GgastosColors.bgSurfaceRaised,
  },
  title: { ...GgastosType.displaySm, color: GgastosColors.inkStrong },
  input: {
    borderWidth: 1,
    borderColor: GgastosColors.lineSoft,
    borderRadius: GgastosRadius.md,
    paddingHorizontal: GgastosSpacing.space4,
    paddingVertical: GgastosSpacing.space3,
    ...GgastosType.bodyMd,
    color: GgastosColors.inkStrong,
  },
  helper: { ...GgastosType.bodySm, color: GgastosColors.inkSoft },
  error: { ...GgastosType.bodySm, color: GgastosColors.expense },
});
