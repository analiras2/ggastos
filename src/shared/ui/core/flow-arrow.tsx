import { GgastosColors } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';

// "in": money received (green arrow down); "out": money spent (red arrow up).
export type FlowDirection = 'in' | 'out';

const FLOW_ARROW_SIZE = 10;

export function FlowArrow({ direction }: { direction: FlowDirection }) {
  return direction === 'in' ? (
    <Icon name="arrow-down" size={FLOW_ARROW_SIZE} color={GgastosColors.income} />
  ) : (
    <Icon name="arrow-up" size={FLOW_ARROW_SIZE} color={GgastosColors.expense} />
  );
}
