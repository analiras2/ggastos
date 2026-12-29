import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ANALYSIS_COPY } from '@/features/category-analysis/analysis-copy';
import { AnalysisSection } from '@/features/category-analysis/analysis-section';
import type { AnalysisView } from '@/features/category-analysis/analysis-view';
import type { AnalysedCategory } from '@/features/category-analysis/contract';
import { RankingBars } from '@/features/category-analysis/ranking-bars';
import { ShareRings } from '@/features/category-analysis/share-rings';
import { TrendChart } from '@/features/category-analysis/trend-chart';
import { useCategoryAnalysisViewModel } from '@/features/category-analysis/use-category-analysis-view-model';
import { categoryColorOnWhite, softCategoryColor } from '@/shared/theme/category-colors';
import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { SheetModal } from '@/shared/ui/core/sheet-modal';
import { SectionSwitch } from '@/shared/ui/navigation/section-switch';

type CategoryAnalysisSheetProps = { category: AnalysedCategory; monthKey: string; onClose: () => void };

// What the category costs over time, its weight in the whole and the entries behind it.
export function CategoryAnalysisSheet({ category, monthKey, onClose }: CategoryAnalysisSheetProps) {
  const viewModel = useCategoryAnalysisViewModel(category, monthKey);
  const color = categoryColorOnWhite(category.color);

  return (
    <SheetModal
      title={ANALYSIS_COPY[category.impactType].title}
      subtitle={category.name}
      subtitleStyle={[styles.category, { color }]}
      onClose={onClose}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <SectionSwitch options={viewModel.scopeOptions} value={viewModel.scope} onChange={viewModel.setScope} />
        {viewModel.isLoading ? <Text style={styles.status}>Carregando análise...</Text> : null}
        {viewModel.isError ? <Text style={styles.status}>Não foi possível carregar a análise desta categoria.</Text> : null}
        {viewModel.view ? <AnalysisContent view={viewModel.view} color={color} /> : null}
      </ScrollView>
    </SheetModal>
  );
}

function AnalysisContent({ view, color }: { view: AnalysisView; color: string }) {
  const softColor = softCategoryColor(color);

  return (
    <>
      <Amount label={view.settledLabel} value={view.settled} />
      {view.pending ? <Amount {...view.pending} /> : null}
      <AnalysisSection sentence={view.trend.sentence}>
        <TrendChart points={view.trend.points} color={color} />
      </AnalysisSection>
      {view.share ? (
        <AnalysisSection sentence={view.share.sentence}>
          <ShareRings rings={view.share.rings} color={color} trackColor={softColor} />
        </AnalysisSection>
      ) : null}
      {view.ranking ? (
        <AnalysisSection sentence={view.ranking.sentence}>
          <RankingBars bars={view.ranking.bars} color={color} softColor={softColor} />
        </AnalysisSection>
      ) : null}
    </>
  );
}

function Amount({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text style={styles.amountLabel}>{label}</Text>
      <Text style={styles.amount}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  category: { ...GgastosType.displaySm },
  content: { gap: GgastosSpacing.space4, padding: GgastosSpacing.space4, paddingBottom: GgastosSpacing.space7 },
  status: { ...GgastosType.bodyMd, color: GgastosColors.inkFaint, textAlign: 'center', paddingVertical: GgastosSpacing.space6 },
  amountLabel: { ...GgastosType.label, fontFamily: GgastosFonts.body, color: GgastosColors.inkStrong },
  amount: { ...GgastosType.bodyMd, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
});
