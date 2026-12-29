export type ChartPoint = { x: number; y: number };

const CURVE_TENSION = 0.5;

// Spreads the values over the plot; equal values draw a flat line in the middle.
export function toChartPoints(values: number[], width: number, top: number, height: number): ChartPoint[] {
  const lowest = Math.min(...values);
  const range = Math.max(...values) - lowest;
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values.map((value, index) => ({
    x: index * step,
    y: top + (range === 0 ? height / 2 : height * (1 - (value - lowest) / range)),
  }));
}

// A curve that leaves and reaches every point flat, so it never goes past the real values.
export function smoothPath(points: ChartPoint[]): string {
  return points.reduce((path, point, index) => {
    if (index === 0) {
      return `M ${point.x} ${point.y}`;
    }
    const previous = points[index - 1];
    const bend = (point.x - previous.x) * CURVE_TENSION;
    return `${path} C ${previous.x + bend} ${previous.y} ${point.x - bend} ${point.y} ${point.x} ${point.y}`;
  }, '');
}

// The two points worth a value label: the latest, and the peak (or the lowest, when the latest is the peak).
export function highlightedIndexes(values: number[]): number[] {
  const last = values.length - 1;
  const highest = values.indexOf(Math.max(...values));
  if (values[highest] !== values[last]) {
    return [highest, last];
  }
  const lowest = values.indexOf(Math.min(...values));
  return values[lowest] === values[last] ? [last] : [lowest, last];
}

// Left edge of a label centered on its point and kept inside the chart.
export function labelLeft(centerX: number, labelWidth: number, chartWidth: number): number {
  return Math.min(Math.max(centerX - labelWidth / 2, 0), Math.max(chartWidth - labelWidth, 0));
}
