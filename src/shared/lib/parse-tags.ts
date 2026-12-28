const TAG_PATTERN = /^#[\p{L}\p{N}_-]+$/u;

// "#irmã #eletronico" -> ["#irmã", "#eletronico"]. Anything that is not a "#word" is dropped.
export function parseTagsInput(input: string): string[] {
  return [...new Set(input.split(/\s+/).filter((tag) => TAG_PATTERN.test(tag)))];
}

// What the person types for one tag -> the stored "#word" form: "#Casa nova" and "Casa nova" both
// become "#Casa-nova". Null when nothing usable is left.
export function normalizeTag(input: string): string | null {
  const word = input.trim().replace(/^#+/, '').trim().replace(/\s+/g, '-');
  const tag = `#${word}`;
  return TAG_PATTERN.test(tag) ? tag : null;
}
