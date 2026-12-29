import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import type { TrendPoint } from '@/features/category-analysis/analysis-view';
import { highlightedIndexes, labelLeft, smoothPath, toChartPoints } from '@/features/category-analysis/trend-geometry';
import { formatCurrencyCents } from '@/shared/lib/format-currency';
import { categoryIconColor } from '@/shared/theme/category-colors';
import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const LABEL_WIDTH = 88;
const LABEL_HEIGHT = 29;
const LABEL_RADIUS = 4;
const LABEL_GAP = 6;
const STEM_LENGTH = 10;
const PLOT_HEIGHT = 48;
const STROKE_WIDTH = 5;
const STEM_WIDTH = 2;
// Keeps the round ends of the line inside the drawing.
const EDGE = STROKE_WIDTH / 2;

type TrendChartProps = { points: TrendPoint[]; color: string };

// The category's amount over time, with the value of the latest point and of the peak.
export function TrendChart({ points, color }: TrendChartProps) {
  const [width, setWidth] = useState(0);
  const values = points.map((point) => point.cents);
  const highlights = highlightedIndexes(values);
  const step = (width - EDGE * 2) / Math.max(points.length - 1, 1);
  // Labels that would touch each other go on two levels, the latest on top.
  const lefts = highlights.map((index) => labelLeft(EDGE + index * step, LABEL_WIDTH, width));
  const isStacked = lefts.length > 1 && lefts[1] - lefts[0] < LABEL_WIDTH + LABEL_GAP;
  const labelsHeight = isStacked ? LABEL_HEIGHT * 2 + LABEL_GAP : LABEL_HEIGHT;
  const plotTop = labelsHeight + STEM_LENGTH;
  const height = plotTop + PLOT_HEIGHT + EDGE;
  const chartPoints = toChartPoints(values, width - EDGE * 2, plotTop, PLOT_HEIGHT).map(({ x, y }) => ({ x: x + EDGE, y }));
  const labelTops = highlights.map((_, order) => (isStacked && order === 0 ? LABEL_HEIGHT + LABEL_GAP : 0));

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={points.map((point) => `${point.label}: ${formatCurrencyCents(point.cents)}`).join(', ')}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={styles.container}
    >
      <View style={{ height }}>
        {width > 0 ? (
          <>
            <Svg width={width} height={height}>
              {highlights.map((index, order) => (
                <Line
                  key={points[index].key}
                  x1={chartPoints[index].x}
                  x2={chartPoints[index].x}
                  y1={labelTops[order] + LABEL_HEIGHT - LABEL_RADIUS}
                  y2={chartPoints[index].y}
                  stroke={color}
                  strokeWidth={STEM_WIDTH}
                />
              ))}
              <Path d={smoothPath(chartPoints)} fill="none" stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
            </Svg>
            {highlights.map((index, order) => (
              <View key={points[index].key} style={[styles.label, { backgroundColor: color, left: lefts[order], top: labelTops[order] }]}>
                <Text style={[styles.labelText, { color: categoryIconColor(color) }]} numberOfLines={1}>
                  {formatCurrencyCents(points[index].cents)}
                </Text>
              </View>
            ))}
          </>
        ) : null}
      </View>
      <View style={styles.axis}>
        {points.map((point) => (
          <Text key={point.key} style={styles.axisLabel}>{point.label}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: GgastosSpacing.space3 },
  label: {
    position: 'absolute',
    width: LABEL_WIDTH,
    height: LABEL_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: LABEL_RADIUS,
  },
  labelText: { ...GgastosType.micro, fontFamily: GgastosFonts.bodySemibold },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
  axisLabel: { ...GgastosType.bodySm, color: GgastosColors.inkStrong },
});
