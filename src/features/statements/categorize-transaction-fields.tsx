import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { monthLabel } from '@/shared/lib/month';
import { GgastosColors, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { RadioGroup } from '@/shared/ui/forms/radio-group';
import type { RecurrenceBlock } from '@/features/statements/uncategorized-transaction';
import type { CategorizeTransactionViewModel, EntryFrequency } from '@/features/statements/use-categorize-transaction-view-model';

const INPUT_HEIGHT = 40;
const MAX_TITLE_LENGTH = 120;

const BLOCK_HINTS: Record<RecurrenceBlock, string> = {
  INSTALLMENT: 'As próximas parcelas são planejadas pela importação.',
  REFUND: 'Um crédito na fatura não vira lançamento recorrente.',
};

type FieldsProps = { viewModel: CategorizeTransactionViewModel };

export function TitleField({ viewModel }: FieldsProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Título</Text>
      <TextInput
        accessibilityLabel="Título"
        maxLength={MAX_TITLE_LENGTH}
        onChangeText={viewModel.setTitle}
        style={styles.input}
        value={viewModel.title}
      />
    </View>
  );
}

function frequencyHint({ recurrenceBlock, frequency, recurrenceMonth }: CategorizeTransactionViewModel): string | null {
  if (recurrenceBlock) {
    return BLOCK_HINTS[recurrenceBlock];
  }
  return frequency === 'RECURRING'
    ? `Cria um lançamento planejado todo mês, a partir de ${monthLabel(recurrenceMonth)}.`
    : null;
}

export function FrequencyField({ viewModel }: FieldsProps) {
  const hint = frequencyHint(viewModel);
  return (
    <View>
      <RadioGroup<EntryFrequency>
        label="Frequência"
        value={viewModel.frequency}
        onChange={viewModel.setFrequency}
        options={[
          { value: 'ONE_OFF', label: 'Única/Pontual' },
          { value: 'RECURRING', label: 'Recorrente', disabled: viewModel.recurrenceBlock !== null },
        ]}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function AutoCategorizeCard({ viewModel }: FieldsProps) {
  const { canSaveAsRule } = viewModel;
  return (
    <View style={styles.ruleCard}>
      <Text style={styles.ruleText}>
        {canSaveAsRule
          ? 'Autorizo que o GGastos categorize os próximos lançamentos desse comércio automaticamente.'
          : 'A descrição deste lançamento é genérica demais para categorizar os próximos automaticamente.'}
      </Text>
      <Switch
        accessibilityLabel="Categorizar os próximos automaticamente"
        disabled={!canSaveAsRule}
        value={viewModel.saveAsRule}
        onValueChange={viewModel.setSaveAsRule}
        trackColor={{ true: GgastosColors.income, false: GgastosColors.lineSoft }}
        {...{ activeThumbColor: GgastosColors.bgBase }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: GgastosSpacing.space2 },
  label: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
  input: {
    ...GgastosType.bodyMd,
    height: INPUT_HEIGHT,
    paddingHorizontal: GgastosSpacing.space4,
    borderWidth: 1,
    borderColor: GgastosColors.lineSoft,
    borderRadius: GgastosRadius.xs,
    color: GgastosColors.inkStrong,
  },
  hint: { ...GgastosType.bodySm, color: GgastosColors.inkSoft },
  ruleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GgastosSpacing.space4,
    padding: GgastosSpacing.space4,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.bgSurface,
  },
  ruleText: { ...GgastosType.micro, flex: 1, color: GgastosColors.inkStrong },
});
