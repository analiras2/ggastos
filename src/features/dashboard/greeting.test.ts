import { describe, expect, it } from 'vitest';

import { greetingForHour } from '@/features/dashboard/greeting';

describe('greetingForHour', () => {
  it('says good morning from 5h to 11h', () => {
    expect(greetingForHour(5)).toBe('Bom dia');
    expect(greetingForHour(11)).toBe('Bom dia');
  });

  it('says good afternoon from 12h to 17h', () => {
    expect(greetingForHour(12)).toBe('Boa tarde');
    expect(greetingForHour(17)).toBe('Boa tarde');
  });

  it('says good evening at night and before dawn', () => {
    expect(greetingForHour(18)).toBe('Boa noite');
    expect(greetingForHour(0)).toBe('Boa noite');
    expect(greetingForHour(4)).toBe('Boa noite');
  });
});
