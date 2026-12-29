import type { AnalysedImpactType } from '@/features/category-analysis/contract';

type AnalysisCopy = {
  title: string;
  // "A despesa": opens the sentences about the category.
  subject: string;
  compared: string;
  settledTotal: string;
  pendingTotal: string;
  // "da sua despesa mensal"
  whole: string;
  largestEntry: string;
};

export const ANALYSIS_COPY: Record<AnalysedImpactType, AnalysisCopy> = {
  EXPENSE: {
    title: 'Consulta de despesa',
    subject: 'A despesa',
    compared: 'comparada',
    settledTotal: 'Total gasto',
    pendingTotal: 'Saldo devedor',
    whole: 'da sua despesa',
    largestEntry: 'seu maior gasto é com',
  },
  INCOME: {
    title: 'Consulta de receita',
    subject: 'A receita',
    compared: 'comparada',
    settledTotal: 'Total recebido',
    pendingTotal: 'Saldo a receber',
    whole: 'da sua receita',
    largestEntry: 'sua maior receita é com',
  },
  INVESTMENT: {
    title: 'Consulta de investimento',
    subject: 'O investimento',
    compared: 'comparado',
    settledTotal: 'Total investido',
    pendingTotal: 'Saldo a investir',
    whole: 'do seu investimento',
    largestEntry: 'seu maior investimento é com',
  },
};
