// A sentence with some words in bold.
export type TextSegment = { text: string; isStrong?: boolean };
export type Sentence = TextSegment[];

export type TrendPoint = { key: string; label: string; cents: number };

export type ShareRing = {
  caption: string;
  // Null when there is nothing to compare with, such as a period without income.
  percent: number | null;
  label: string;
};

export type RankingBar = { title: string; value: string; barPercent: number };

export type AnalysisView = {
  settledLabel: string;
  settled: string;
  // Left out of the month, which the category's list already splits.
  pending: { label: string; value: string } | null;
  trend: { sentence: Sentence; points: TrendPoint[] };
  // Null when nothing was settled in the period.
  share: { sentence: Sentence; rings: ShareRing[] } | null;
  ranking: { sentence: Sentence; bars: RankingBar[] } | null;
};
