import { useMemo, useState } from 'react';

import keepCategorizingIllustration from '@/assets/illustrations/keep-categorizing.png';
import { PromptSheet } from '@/shared/ui/cards/prompt-sheet';
import { SheetModal } from '@/shared/ui/core/sheet-modal';
import { CategorizeSkeleton } from '@/features/statements/categorize-skeleton';
import { CategorizeStep } from '@/features/statements/categorize-step';
import { summarizeImports } from '@/features/statements/statement-import-summary';
import { StatementUploadStep } from '@/features/statements/statement-upload-step';
import { useStatementImportViewModel } from '@/features/statements/use-statement-import-view-model';

// The drawing has empty space above it, which the design cuts off.
const ILLUSTRATION_TOP_CROP = 0.17;

type StatementImportSheetProps = { visible: boolean; onClose: () => void };

// The whole import in one sheet: choose the files, wait for the import, categorize what is new.
export function StatementImportSheet({ visible, onClose }: StatementImportSheetProps) {
  const viewModel = useStatementImportViewModel();
  const [pendingCount, setPendingCount] = useState(0);
  const [isConfirmingExit, setIsConfirmingExit] = useState(false);
  const { files, phase } = viewModel;
  const results = useMemo(() => files.flatMap((file) => (file.result ? [file.result] : [])), [files]);
  const batchIds = useMemo(() => results.map((result) => result.batchId), [results]);

  function handleExit() {
    setIsConfirmingExit(false);
    setPendingCount(0);
    viewModel.reset();
    onClose();
  }

  function handleClose() {
    if (phase === 'CATEGORIZE' && pendingCount > 0) {
      setIsConfirmingExit(true);
      return;
    }
    handleExit();
  }

  return (
    <SheetModal visible={visible} title="Importar fatura" onClose={handleClose}>
      {phase === 'UPLOAD' ? <StatementUploadStep viewModel={viewModel} /> : null}
      {phase === 'SYNCING' ? <CategorizeSkeleton /> : null}
      {phase === 'CATEGORIZE' ? (
        <CategorizeStep
          batchIds={batchIds}
          importSummary={summarizeImports(results)}
          onPendingCountChange={setPendingCount}
          onFinish={handleExit}
        />
      ) : null}
      <PromptSheet
        visible={isConfirmingExit}
        illustration={keepCategorizingIllustration}
        illustrationTopCrop={ILLUSTRATION_TOP_CROP}
        title="Quer realmente sair?"
        message="Categorizar ajuda a organizar e acompanhar melhor seus gastos. Mas não se preocupe, você pode fazer isso depois."
        actionLabel="Continuar categorizando"
        onAction={() => setIsConfirmingExit(false)}
        secondaryAction={{ label: 'Sair e terminar depois', onPress: handleExit }}
        onClose={() => setIsConfirmingExit(false)}
      />
    </SheetModal>
  );
}
