import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Button } from '@/shared/ui/core/button';
import { AddStatementFileCard, StatementFileCard } from '@/features/statements/statement-file-card';
import { MAX_STATEMENT_FILES } from '@/features/statements/statement-import-queue';
import type { StatementImportViewModel } from '@/features/statements/use-statement-import-view-model';

const CARD_GAP = 10;
const CONTINUE_WIDTH = 193;
const CONTINUE_HEIGHT = 50;

export function StatementUploadStep({ viewModel }: { viewModel: StatementImportViewModel }) {
  const { files } = viewModel;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {files.map((file) => (
        <StatementFileCard key={file.id} file={file} onRemove={viewModel.handleRemoveFile} />
      ))}
      {files.length > 0 ? <View style={styles.divider} /> : null}
      {files.length < MAX_STATEMENT_FILES ? <AddStatementFileCard onPress={viewModel.handlePickFiles} /> : null}
      <Text style={styles.hint}>
        Você pode importar até <Text style={styles.hintStrong}>{MAX_STATEMENT_FILES}</Text> faturas de uma vez.
      </Text>
      {viewModel.notice ? <Text style={styles.notice}>{viewModel.notice}</Text> : null}
      <Button disabled={!viewModel.canContinue} onPress={viewModel.handleContinue} style={styles.continue}>
        Continuar
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: GgastosSpacing.space5, paddingTop: GgastosSpacing.space6, gap: CARD_GAP },
  divider: { height: 1, backgroundColor: GgastosColors.lineSofter },
  hint: { ...GgastosType.bodyMd, color: GgastosColors.inkSoft, textAlign: 'right' },
  hintStrong: { fontFamily: GgastosFonts.bodyBold },
  notice: { ...GgastosType.bodySm, color: GgastosColors.expense, textAlign: 'right' },
  continue: { alignSelf: 'flex-end', width: CONTINUE_WIDTH, height: CONTINUE_HEIGHT },
});
