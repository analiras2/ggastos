import { StyleSheet, Text, View } from 'react-native';

import { GgastosColors, GgastosFonts, GgastosSpacing, GgastosType } from '@/shared/theme/ggastos-theme';

const TITLE_SIZE = 28;
const TITLE_LINE_HEIGHT = 34;

type CategorizeIntroProps = { message: string };

export function CategorizeIntro({ message }: CategorizeIntroProps) {
  return (
    <View style={styles.intro}>
      <Text accessibilityRole="header" style={styles.title}>Categorizar</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: GgastosSpacing.space2 },
  title: { fontFamily: GgastosFonts.display, fontSize: TITLE_SIZE, lineHeight: TITLE_LINE_HEIGHT, color: GgastosColors.inkStrong },
  message: { ...GgastosType.bodyMd, color: GgastosColors.inkStrong },
});
