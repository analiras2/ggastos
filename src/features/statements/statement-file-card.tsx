import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import fileIcon from '@/assets/icons/file-download.svg';
import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';
import { formatFileSize, progressOf, type QueuedFile } from '@/features/statements/statement-import-queue';

const FILE_ICON_SIZE = 24;
const REMOVE_ICON_SIZE = 20;
const PROGRESS_HEIGHT = 4;
const HIT_SLOP = 12;

type FileCardProps = { title: string; description: string; trailing?: ReactNode; children?: ReactNode };

function FileCard({ title, description, trailing, children }: FileCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Image source={{ uri: fileIcon }} style={styles.icon} accessibilityIgnoresInvertColors />
        <View style={styles.info}>
          <Text numberOfLines={1} style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        {trailing}
      </View>
      {children}
    </View>
  );
}

type StatementFileCardProps = { file: QueuedFile; onRemove: (id: string) => void };

// A chosen file: its name and size, how far it was read, and what went wrong with it.
export function StatementFileCard({ file, onRemove }: StatementFileCardProps) {
  const isImported = file.status === 'IMPORTED';
  const size = formatFileSize(file.size);

  return (
    <FileCard
      title={file.name}
      description={isImported ? `${size} · Importada` : size}
      trailing={
        isImported ? null : (
          <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${file.name}`} hitSlop={HIT_SLOP} onPress={() => onRemove(file.id)}>
            <Icon name="x" size={REMOVE_ICON_SIZE} />
          </Pressable>
        )
      }
    >
      {file.errorMessage ? (
        <Text style={styles.error}>{file.errorMessage}</Text>
      ) : (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progressOf(file.status) * 100}%` }]} />
        </View>
      )}
    </FileCard>
  );
}

export function AddStatementFileCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Selecionar arquivo" onPress={onPress}>
      <FileCard title="Selecionar arquivo" description="CSV ou PDF do seu banco" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: GgastosSpacing.space4,
    padding: GgastosSpacing.space4,
    borderRadius: GgastosRadius.xs,
    backgroundColor: GgastosColors.bgSurface,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: GgastosSpacing.space4 },
  icon: { width: FILE_ICON_SIZE, height: FILE_ICON_SIZE },
  info: { flex: 1, gap: GgastosSpacing.space1 },
  title: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  description: { ...GgastosType.label, fontFamily: GgastosFonts.body, color: GgastosColors.inkStrong },
  error: { ...GgastosType.bodySm, color: GgastosColors.expense },
  track: { height: PROGRESS_HEIGHT, borderRadius: GgastosRadius.pill, backgroundColor: GgastosColors.progressTrack, overflow: 'hidden' },
  fill: { height: PROGRESS_HEIGHT, borderRadius: GgastosRadius.pill, backgroundColor: GgastosColors.progress },
});
