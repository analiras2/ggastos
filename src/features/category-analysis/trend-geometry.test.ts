import { describe, expect, it } from 'vitest';

import { highlightedIndexes, labelLeft, smoothPath, toChartPoints } from '@/features/category-analysis/trend-geometry';

describe('toChartPoints', () => {
  it('puts the highest value at the top and the lowest at the bottom', () => {
    expect(toChartPoints([0, 10, 5], 100, 20, 40)).toEqual([{ x: 0, y: 60 }, { x: 50, y: 20 }, { x: 100, y: 40 }]);
  });

  it('draws equal values as a flat line', () => {
    expect(toChartPoints([3, 3], 100, 0, 40).map((point) => point.y)).toEqual([20, 20]);
  });
});

describe('smoothPath', () => {
  it('starts at the first point and ends at the last', () => {
    expect(smoothPath([{ x: 0, y: 1 }, { x: 10, y: 5 }])).toBe('M 0 1 C 5 1 5 5 10 5');
  });
});

describe('highlightedIndexes', () => {
  it.each([
    [[1, 9, 5], [1, 2]],
    [[4, 1, 9], [1, 2]],
    [[0, 0, 0], [2]],
  ])('%j highlights %j', (values, expected) => {
    expect(highlightedIndexes(values)).toEqual(expected);
  });
});

describe('labelLeft', () => {
  it('centers the label and keeps it inside the chart', () => {
    expect([labelLeft(100, 40, 200), labelLeft(5, 40, 200), labelLeft(200, 40, 200)]).toEqual([80, 0, 160]);
  });
});
