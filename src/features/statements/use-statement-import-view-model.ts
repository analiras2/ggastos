import { useCallback, useRef, useState } from 'react';

import { errorMessageOf } from '@/shared/lib/error-message';
import { pickFiles } from '@/shared/lib/pick-file';
import { loadStatementContents, STATEMENT_MIME_TYPES } from '@/features/statements/statement-file';
import { acceptPickedFiles, canContinue, patchFile, type QueuedFile } from '@/features/statements/statement-import-queue';
import {
  getFormattedImportCardStatementError,
  useImportCardStatement,
} from '@/features/statements/use-import-card-statement';

export type ImportPhase = 'UPLOAD' | 'SYNCING' | 'CATEGORIZE';

export interface StatementImportViewModel {
  phase: ImportPhase;
  files: QueuedFile[];
  notice: string | null;
  canContinue: boolean;
  handlePickFiles: () => Promise<void>;
  handleRemoveFile: (id: string) => void;
  handleContinue: () => Promise<void>;
  reset: () => void;
}

function toQueuedFile(file: File): QueuedFile {
  return {
    id: crypto.randomUUID(),
    name: file.name,
    size: file.size,
    status: 'READING',
    contents: null,
    errorMessage: null,
    result: null,
  };
}

export function useStatementImportViewModel(): StatementImportViewModel {
  const { mutateAsync: importStatement } = useImportCardStatement();
  const [phase, setPhase] = useState<ImportPhase>('UPLOAD');
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  // Closing the sheet starts a new session, so an import still running stops after its current file.
  const sessionRef = useRef(0);

  const patch = useCallback((id: string, changes: Partial<QueuedFile>) => {
    setFiles((current) => patchFile(current, id, changes));
  }, []);

  const reset = useCallback(() => {
    sessionRef.current += 1;
    setPhase('UPLOAD');
    setFiles([]);
    setNotice(null);
  }, []);

  const handlePickFiles = useCallback(async () => {
    const session = sessionRef.current;
    const picked = await pickFiles(STATEMENT_MIME_TYPES);
    if (picked.length === 0 || sessionRef.current !== session) {
      return;
    }

    const { accepted, notice: pickNotice } = acceptPickedFiles(files, picked);
    const entries = accepted.map((file) => ({ file, queued: toQueuedFile(file) }));
    setNotice(pickNotice);
    setFiles((current) => [...current, ...entries.map((entry) => entry.queued)]);

    await Promise.all(
      entries.map(async ({ file, queued }) => {
        try {
          patch(queued.id, { status: 'READY', contents: await loadStatementContents(file) });
        } catch (error) {
          patch(queued.id, { status: 'INVALID', errorMessage: errorMessageOf(error, 'Não foi possível ler o arquivo.') });
        }
      })
    );
  }, [files, patch]);

  const handleRemoveFile = useCallback((id: string) => {
    setNotice(null);
    setFiles((current) => current.filter((file) => file.id !== id));
  }, []);

  // One file at a time: the installments planned by a statement must exist before the next one is matched.
  const handleContinue = useCallback(async () => {
    const session = sessionRef.current;
    let hasFailure = false;
    setNotice(null);
    setPhase('SYNCING');

    for (const { id, name, contents, status } of files) {
      if (status === 'IMPORTED' || contents === null) {
        continue;
      }
      try {
        const result = await importStatement({ fileName: name, contents });
        patch(id, { status: 'IMPORTED', errorMessage: null, result });
      } catch (error) {
        hasFailure = true;
        patch(id, { status: 'FAILED', errorMessage: getFormattedImportCardStatementError(error) });
      }
      if (sessionRef.current !== session) {
        return;
      }
    }

    setPhase(hasFailure ? 'UPLOAD' : 'CATEGORIZE');
  }, [files, importStatement, patch]);

  return {
    phase,
    files,
    notice,
    canContinue: canContinue(files),
    handlePickFiles,
    handleRemoveFile,
    handleContinue,
    reset,
  };
}
