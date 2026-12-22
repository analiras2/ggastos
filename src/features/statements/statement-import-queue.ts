import type { ImportCardStatementResult } from '@/features/statements/use-import-card-statement';

export const MAX_STATEMENT_FILES = 5;

// READING: loading its text. INVALID: cannot be imported. READY: waiting for "Continuar".
// FAILED: the import refused it, and it can be tried again.
export type QueuedFileStatus = 'READING' | 'INVALID' | 'READY' | 'FAILED' | 'IMPORTED';

export type QueuedFile = {
  id: string;
  name: string;
  size: number;
  status: QueuedFileStatus;
  contents: string | null;
  errorMessage: string | null;
  result: ImportCardStatementResult | null;
};

const PROGRESS_BY_STATUS: Record<QueuedFileStatus, number> = {
  READING: 0.4,
  INVALID: 0,
  READY: 1,
  FAILED: 1,
  IMPORTED: 1,
};

const BYTES_PER_KILOBYTE = 1024;

export function progressOf(status: QueuedFileStatus): number {
  return PROGRESS_BY_STATUS[status];
}

export function formatFileSize(bytes: number): string {
  const kilobytes = Math.max(1, Math.round(bytes / BYTES_PER_KILOBYTE));
  if (kilobytes < BYTES_PER_KILOBYTE) {
    return `${kilobytes} KB`;
  }
  return `${(kilobytes / BYTES_PER_KILOBYTE).toFixed(1).replace('.', ',')} MB`;
}

// Every file must be importable: one with a problem has to be removed first.
export function canContinue(files: readonly QueuedFile[]): boolean {
  return files.length > 0 && files.every((file) => file.status !== 'READING' && file.status !== 'INVALID');
}

export function patchFile(files: readonly QueuedFile[], id: string, patch: Partial<QueuedFile>): QueuedFile[] {
  return files.map((file) => (file.id === id ? { ...file, ...patch } : file));
}

type PickedFile = { name: string; size: number };

type AcceptedFiles<T> = { accepted: T[]; notice: string | null };

// Leaves out files already in the list and those above the limit, and says why.
export function acceptPickedFiles<T extends PickedFile>(
  queued: readonly PickedFile[],
  picked: readonly T[]
): AcceptedFiles<T> {
  const fresh = picked.filter(
    (file) => !queued.some((other) => other.name === file.name && other.size === file.size)
  );
  const accepted = fresh.slice(0, Math.max(0, MAX_STATEMENT_FILES - queued.length));

  if (accepted.length < fresh.length) {
    return { accepted, notice: `Só dá para importar ${MAX_STATEMENT_FILES} faturas de uma vez. As demais ficaram de fora.` };
  }
  if (fresh.length < picked.length) {
    return { accepted, notice: 'Esse arquivo já está na lista.' };
  }
  return { accepted, notice: null };
}
