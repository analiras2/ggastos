import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';

const CLOSE_ICON_SIZE = 24;
const CLOSE_HIT_SLOP = 12;
const ILLUSTRATION_HEIGHT = 255;
const SHEET_TOP_RADIUS = 24;
const TITLE_SIZE = 28;
const TITLE_LINE_HEIGHT = 34;

type PromptSheetProps = {
  visible: boolean;
  illustration: string;
  title: string;
  message: string;
  // A short bold line below the message.
  highlight?: string;
  actionLabel: string;
  onAction: () => void;
  onClose: () => void;
};

// Sheet that rises from the bottom with an illustration, a short invitation and one action.
export function PromptSheet({ visible, illustration, title, message, highlight, actionLabel, onAction, onClose }: PromptSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityLabel="Fechar" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.closeRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={CLOSE_HIT_SLOP} onPress={onClose}>
              <Icon name="x" size={CLOSE_ICON_SIZE} color={GgastosColors.inkStrong} />
            </Pressable>
          </View>
          <Image source={{ uri: illustration }} style={styles.illustration} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {highlight ? <Text style={styles.highlight}>{highlight}</Text> : null}
          <Pressable accessibilityRole="button" onPress={onAction} style={styles.action}>
            <Text style={styles.actionLabel}>{`+ ${actionLabel}`}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: GgastosColors.backdrop },
  sheet: {
    gap: GgastosSpacing.space6,
    paddingHorizontal: GgastosSpacing.space4,
    paddingVertical: GgastosSpacing.space5,
    backgroundColor: GgastosColors.bgBase,
    borderTopLeftRadius: SHEET_TOP_RADIUS,
    borderTopRightRadius: SHEET_TOP_RADIUS,
  },
  closeRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  illustration: { width: '100%', height: ILLUSTRATION_HEIGHT },
  title: {
    fontFamily: GgastosFonts.display,
    fontSize: TITLE_SIZE,
    lineHeight: TITLE_LINE_HEIGHT,
    color: GgastosColors.inkStrong,
  },
  message: { ...GgastosType.bodyLg, color: GgastosColors.inkStrong },
  highlight: { ...GgastosType.bodySm, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  action: {
    alignItems: 'center',
    paddingVertical: GgastosSpacing.space3,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.inkStrong,
  },
  actionLabel: { ...GgastosType.bodyLg, color: GgastosColors.onPrimary },
});
