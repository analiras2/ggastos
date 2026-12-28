import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { normalizeTag } from '@/shared/lib/parse-tags';
import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';

const CHIP_HEIGHT = 32;
const ICON_SIZE = 14;
const INPUT_WIDTH = 140;
const HIT_SLOP = 6;

type TagEditorProps = { tags: string[]; onChange: (tags: string[]) => void };

// Tags as chips: "×" takes one out, "Adicionar" opens a small input for a new one.
export function TagEditor({ tags, onChange }: TagEditorProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function commitDraft() {
    const tag = normalizeTag(draft ?? '');
    if (tag && !tags.includes(tag)) {
      onChange([...tags, tag]);
    }
    setDraft(null);
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Tags</Text>
      <View style={styles.row}>
        {tags.map((tag) => (
          <Pressable
            key={tag}
            accessibilityRole="button"
            accessibilityLabel={`Remover ${tag}`}
            hitSlop={HIT_SLOP}
            onPress={() => onChange(tags.filter((other) => other !== tag))}
            style={styles.chip}
          >
            <Text style={styles.chipLabel}>{tag}</Text>
            <Icon name="x" size={ICON_SIZE} />
          </Pressable>
        ))}
        {draft === null ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Adicionar tag" hitSlop={HIT_SLOP} onPress={() => setDraft('')} style={[styles.chip, styles.addChip]}>
            <Text style={[styles.chipLabel, styles.addLabel]}>Adicionar</Text>
            <Icon name="plus" size={ICON_SIZE} color={GgastosColors.onPrimary} />
          </Pressable>
        ) : (
          <TextInput
            autoFocus
            accessibilityLabel="Nova tag"
            autoCapitalize="none"
            onBlur={commitDraft}
            onChangeText={setDraft}
            onSubmitEditing={commitDraft}
            placeholder="Nome da tag"
            placeholderTextColor={GgastosColors.inkFaint}
            style={styles.input}
            value={draft}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: GgastosSpacing.space2 },
  label: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: GgastosSpacing.space2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GgastosSpacing.space2,
    height: CHIP_HEIGHT,
    paddingHorizontal: GgastosSpacing.space2,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.lineSoft,
  },
  chipLabel: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
  addChip: { backgroundColor: GgastosColors.inkStrong },
  addLabel: { color: GgastosColors.onPrimary },
  input: {
    ...GgastosType.bodyMd,
    width: INPUT_WIDTH,
    height: CHIP_HEIGHT,
    paddingHorizontal: GgastosSpacing.space2,
    borderWidth: 1,
    borderColor: GgastosColors.lineSoft,
    borderRadius: GgastosRadius.xs,
    color: GgastosColors.inkStrong,
  },
});
