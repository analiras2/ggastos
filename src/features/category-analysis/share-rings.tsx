import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { ShareRing } from '@/features/category-analysis/analysis-view';
import { PERCENT_FACTOR } from '@/shared/lib/percent';
import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const RING_SIZE = 130;
const RING_STROKE = 19;
const CENTER = RING_SIZE / 2;
const RADIUS = (RING_SIZE - RING_STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const FULL_TURN = 1;

type ShareRingsProps = { rings: ShareRing[]; color: string; trackColor: string };

// How much of a whole the category takes, as an arc starting at the top.
export function ShareRings({ rings, color, trackColor }: ShareRingsProps) {
  return (
    <View style={styles.row}>
      {rings.map((ring) => (
        <View key={ring.caption} style={styles.ring}>
          <Ring percent={ring.percent} color={color} trackColor={trackColor} />
          <View>
            <Text style={styles.percent}>{ring.label}</Text>
            <Text style={styles.caption}>{ring.caption}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function Ring({ percent, color, trackColor }: { percent: number | null; color: string; trackColor: string }) {
  // More than the whole (an expense above the income) fills the ring; the label tells how much.
  const turn = Math.min((percent ?? 0) / PERCENT_FACTOR, FULL_TURN);
  // The round ends stick out by half the stroke on each side.
  const arc = turn === FULL_TURN ? CIRCUMFERENCE : Math.max(turn * CIRCUMFERENCE - RING_STROKE, 0);

  return (
    <Svg width={RING_SIZE} height={RING_SIZE}>
      <Circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke={trackColor} strokeWidth={RING_STROKE} />
      {turn > 0 ? (
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${CIRCUMFERENCE}`}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      ) : null}
    </Svg>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  ring: { flex: 1, alignItems: 'center', gap: GgastosSpacing.space2 },
  percent: { ...GgastosType.bodyLg, fontFamily: GgastosFonts.bodyBold, color: GgastosColors.inkStrong, textAlign: 'center' },
  caption: { ...GgastosType.bodySm, color: GgastosColors.inkSoft, textAlign: 'center' },
});
