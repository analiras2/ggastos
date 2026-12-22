import { describe, expect, it } from 'vitest';

import { normalizeTag, parseTagsInput } from '@/shared/lib/parse-tags';

describe('parseTagsInput', () => {
  it('splits on spaces and keeps accents', () => {
    expect(parseTagsInput('#irmã #eletronico')).toEqual(['#irmã', '#eletronico']);
  });

  it('drops words without the hash and empty input', () => {
    expect(parseTagsInput('viagem #ok  ')).toEqual(['#ok']);
    expect(parseTagsInput('')).toEqual([]);
  });

  it('removes repeated tags', () => {
    expect(parseTagsInput('#a #a #b')).toEqual(['#a', '#b']);
  });
});

describe('normalizeTag', () => {
  it('turns what was typed into a #word', () => {
    expect(normalizeTag('casa')).toBe('#casa');
    expect(normalizeTag('  #irmã ')).toBe('#irmã');
    expect(normalizeTag('casa nova')).toBe('#casa-nova');
  });

  it('refuses empty or unusable text', () => {
    expect(normalizeTag('')).toBeNull();
    expect(normalizeTag('#')).toBeNull();
    expect(normalizeTag('a!b')).toBeNull();
  });
});
