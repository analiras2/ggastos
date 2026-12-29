// Converts a 0–1 fraction to a 0–100 percentage.
export const PERCENT_FACTOR = 100;

const percentFormatter = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// 12.5 -> "12,50%"
export function formatPercent(percent: number): string {
  return `${percentFormatter.format(percent)}%`;
}
