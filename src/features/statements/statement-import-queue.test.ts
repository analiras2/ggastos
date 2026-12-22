import { describe, expect, it } from 'vitest';

import {
  acceptPickedFiles,
  canContinue,
  formatFileSize,
  MAX_STATEMENT_FILES,
  patchFile,
  type QueuedFile,
  type QueuedFileStatus,
} from '@/features/statements/statement-import-queue';

const queued = (id: string, status: QueuedFileStatus = 'READY'): QueuedFile => ({
  id,
  name: `${id}.csv`,
  size: 100,
  status,
  contents: 'date,title,amount',
  errorMessage: null,
  result: null,
});
const picked = (name: string) => ({ name: `${name}.csv`, size: 100 });

describe('acceptPickedFiles', () => {
  it('accepts files up to the limit and says that the others stayed out', () => {
    const { accepted, notice } = acceptPickedFiles(
      [queued('a'), queued('b')],
      ['c', 'd', 'e', 'f'].map(picked)
    );
    expect(accepted.map((file) => file.name)).toEqual(['c.csv', 'd.csv', 'e.csv']);
    expect(notice).toContain(String(MAX_STATEMENT_FILES));
  });

  it('leaves out a file that is already in the list', () => {
    const { accepted, notice } = acceptPickedFiles([queued('a')], [picked('a'), picked('b')]);
    expect(accepted.map((file) => file.name)).toEqual(['b.csv']);
    expect(notice).toBe('Esse arquivo já está na lista.');
  });

  it('has no notice when everything fits', () => {
    expect(acceptPickedFiles([], [picked('a')]).notice).toBeNull();
  });
});

describe('canContinue', () => {
  it('needs at least one file, all of them importable', () => {
    expect(canContinue([])).toBe(false);
    expect(canContinue([queued('a'), queued('b', 'READING')])).toBe(false);
    expect(canContinue([queued('a'), queued('b', 'INVALID')])).toBe(false);
    expect(canContinue([queued('a', 'IMPORTED'), queued('b', 'FAILED')])).toBe(true);
  });
});

describe('patchFile', () => {
  it('changes only the given file', () => {
    const files = patchFile([queued('a'), queued('b')], 'b', { status: 'IMPORTED' });
    expect(files.map((file) => file.status)).toEqual(['READY', 'IMPORTED']);
  });
});

describe('formatFileSize', () => {
  it('uses KB, and MB for larger files', () => {
    expect(formatFileSize(10)).toBe('1 KB');
    expect(formatFileSize(20_480)).toBe('20 KB');
    expect(formatFileSize(1_572_864)).toBe('1,5 MB');
  });
});
