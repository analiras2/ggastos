import { describe, expect, it } from 'vitest';

import { isDeletionConfirmed } from '@/features/settings/delete-confirmation';

describe('isDeletionConfirmed', () => {
  it('accepts the word in any case, with spaces around it', () => {
    expect(isDeletionConfirmed('EXCLUIR')).toBe(true);
    expect(isDeletionConfirmed(' excluir ')).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isDeletionConfirmed('')).toBe(false);
    expect(isDeletionConfirmed('EXCLUI')).toBe(false);
    expect(isDeletionConfirmed('EXCLUIR TUDO')).toBe(false);
  });
});
