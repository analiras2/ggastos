import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosRadius, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';
import { Icon } from '@/shared/ui/core/icon';

const CLOSE_ICON_SIZE = 24;
const CLOSE_HIT_SLOP = 12;
const ILLUSTRATION_HEIGHT = 255;
const CROPPED_ILLUSTRATION_HEIGHT = 260;
const SHEET_TOP_RADIUS = 24;
const TITLE_SIZE = 28;
const TITLE_LINE_HEIGHT = 34;

type PromptSheetProps = {
  visible: boolean;
  illustration: string;
  // Shows the drawing as wide as the sheet, moved up by this share of the frame to cut its empty top.
  illustrationTopCrop?: number;
  title: string;
  message: string;
  // A short bold line below the message.
  highlight?: string;
  actionLabel: string;
  onAction: () => void;
  secondaryAction?: { label: string; onPress: () => void };
  onClose: () => void;
};

// Sheet that rises from the bottom with an illustration, a short text and one or two actions.
export function PromptSheet({ visible, illustration, illustrationTopCrop, title, message, highlight, actionLabel, onAction, secondaryAction, onClose }: PromptSheetProps) {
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
          {illustrationTopCrop === undefined ? (
            <Image source={{ uri: illustration }} style={styles.illustration} resizeMode="contain" accessibilityIgnoresInvertColors />
          ) : (
            <View style={styles.croppedFrame}>
              <Image
                source={{ uri: illustration }}
                style={[styles.croppedIllustration, { marginTop: -illustrationTopCrop * CROPPED_ILLUSTRATION_HEIGHT }]}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </View>
          )}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {highlight ? <Text style={styles.highlight}>{highlight}</Text> : null}
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={onAction} style={styles.action}>
              <Text style={styles.actionLabel}>{actionLabel}</Text>
            </Pressable>
            {secondaryAction ? (
              <Pressable accessibilityRole="button" onPress={secondaryAction.onPress} style={[styles.action, styles.secondaryAction]}>
                <Text style={[styles.actionLabel, styles.secondaryLabel]}>{secondaryAction.label}</Text>
              </Pressable>
            ) : null}
          </View>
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
  croppedFrame: { height: CROPPED_ILLUSTRATION_HEIGHT, overflow: 'hidden' },
  illustration: { width: '100%', height: ILLUSTRATION_HEIGHT },
  croppedIllustration: { width: '100%', aspectRatio: 1 },
  title: {
    fontFamily: GgastosFonts.display,
    fontSize: TITLE_SIZE,
    lineHeight: TITLE_LINE_HEIGHT,
    color: GgastosColors.inkStrong,
  },
  message: { ...GgastosType.bodyLg, color: GgastosColors.inkStrong },
  highlight: { ...GgastosType.bodySm, fontFamily: GgastosFonts.bodySemibold, color: GgastosColors.inkStrong },
  actions: { gap: GgastosSpacing.space4 },
  action: {
    alignItems: 'center',
    paddingVertical: GgastosSpacing.space3,
    borderRadius: GgastosRadius.pill,
    backgroundColor: GgastosColors.inkStrong,
  },
  actionLabel: { ...GgastosType.bodyLg, color: GgastosColors.onPrimary },
  secondaryAction: { backgroundColor: GgastosColors.controlSoft },
  secondaryLabel: { color: GgastosColors.inkStrong },
});
