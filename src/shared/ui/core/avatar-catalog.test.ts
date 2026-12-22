import { describe, expect, it } from 'vitest';

import { AVATAR_OPTIONS, findAvatar } from '@/shared/ui/core/avatar-catalog';

describe('avatar catalog', () => {
  it('has a distinct id and picture per option', () => {
    expect(new Set(AVATAR_OPTIONS.map((option) => option.id)).size).toBe(AVATAR_OPTIONS.length);
    expect(new Set(AVATAR_OPTIONS.map((option) => option.source)).size).toBe(AVATAR_OPTIONS.length);
  });

  it('finds an avatar by id and ignores unknown or missing ones', () => {
    expect(findAvatar('07')?.id).toBe('07');
    expect(findAvatar('99')).toBeNull();
    expect(findAvatar(null)).toBeNull();
  });
});
