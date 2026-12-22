import { StyleSheet, Text, TextInput, View } from 'react-native';

import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';
import { SheetModal } from '@/shared/ui/core/sheet-modal';
import { DELETE_CONFIRMATION_WORD } from '@/features/settings/delete-confirmation';
import { useDeleteDataViewModel } from '@/features/settings/use-delete-data-view-model';

const INPUT_MIN_HEIGHT = 44;

type DeleteDataSheetProps = { visible: boolean; onClose: () => void };

// Mounted only while open, so the confirmation word has to be typed every time.
export function DeleteDataSheet({ visible, onClose }: DeleteDataSheetProps) {
  return (
    <SheetModal visible={visible} title="Excluir dados" onClose={onClose}>
      {visible ? <DeleteDataForm onClose={onClose} /> : null}
    </SheetModal>
  );
}

function DeleteDataForm({ onClose }: { onClose: () => void }) {
  const viewModel = useDeleteDataViewModel();

  if (viewModel.isDone) {
    return (
      <View style={styles.content}>
        <Text style={styles.title}>Dados excluídos</Text>
        <Text style={styles.message}>Sua conta continua ativa e pronta para recomeçar do zero.</Text>
        <Button fullWidth onPress={onClose}>Concluir</Button>
      </View>
    );
  }

  return (
    <View style={styles.content}>
      <Text style={styles.title}>Esta ação não pode ser desfeita</Text>
      <Text style={styles.message}>
        Vamos apagar todos os seus lançamentos, faturas importadas, recorrentes, fechamentos de mês, o saldo da carteira
        e as categorias que você criou.
      </Text>
      <Text style={styles.message}>Sua conta, seu nome e seu avatar continuam.</Text>
      <View style={styles.field}>
        <Text style={styles.label}>{`Digite ${DELETE_CONFIRMATION_WORD} para confirmar`}</Text>
        <TextInput
          accessibilityLabel={`Digite ${DELETE_CONFIRMATION_WORD} para confirmar`}
          autoCapitalize="characters"
          autoCorrect={false}
          editable={!viewModel.isDeleting}
          onChangeText={viewModel.setTypedText}
          style={styles.input}
          value={viewModel.typedText}
        />
      </View>
      {viewModel.errorMessage ? <Text style={styles.error}>{viewModel.errorMessage}</Text> : null}
      <Button fullWidth variant="danger" disabled={!viewModel.canDelete} onPress={viewModel.handleDelete}>
        {viewModel.isDeleting ? 'Excluindo...' : 'Excluir meus dados'}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: GgastosSpacing.space5, gap: GgastosSpacing.space4 },
  title: { ...GgastosType.displaySm, color: GgastosColors.inkStrong },
  message: { ...GgastosType.bodyMd, color: GgastosColors.inkSoft },
  field: { gap: GgastosSpacing.space2 },
  label: { ...GgastosType.label, color: GgastosColors.inkStrong },
  input: {
    ...GgastosType.bodyLg,
    minHeight: INPUT_MIN_HEIGHT,
    paddingHorizontal: GgastosSpacing.space4,
    borderWidth: 1,
    borderColor: GgastosColors.lineSoft,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.bgSurface,
    color: GgastosColors.inkStrong,
  },
  error: { ...GgastosType.bodySm, color: GgastosColors.expense },
});
