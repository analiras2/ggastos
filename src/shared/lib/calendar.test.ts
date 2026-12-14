import { describe, expect, it } from 'vitest';

import { buildCalendarWeeks, shiftYearMonth } from './calendar';

describe('buildCalendarWeeks', () => {
  it('starts on the weekday of day 1 and pads the last week', () => {
    // December 2026 starts on a Tuesday and has 31 days.
    const weeks = buildCalendarWeeks(2026, 11);
    expect(weeks[0]).toEqual([null, null, 1, 2, 3, 4, 5]);
    expect(weeks.at(-1)).toEqual([27, 28, 29, 30, 31, null, null]);
    expect(weeks).toHaveLength(5);
  });

  it('handles leap years', () => {
    const days = buildCalendarWeeks(2028, 1).flat().filter((day) => day !== null);
    expect(days.at(-1)).toBe(29);
  });

  it('fits a month that starts on Sunday in whole weeks', () => {
    // February 2026 starts on a Sunday and has 28 days.
    expect(buildCalendarWeeks(2026, 1)).toHaveLength(4);
  });
});

describe('shiftYearMonth', () => {
  it('crosses year boundaries', () => {
    expect(shiftYearMonth(2026, 11, 1)).toEqual({ year: 2027, monthIndex: 0 });
    expect(shiftYearMonth(2027, 0, -1)).toEqual({ year: 2026, monthIndex: 11 });
  });
});
