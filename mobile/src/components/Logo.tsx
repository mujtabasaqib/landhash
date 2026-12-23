import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export default function Logo({ size = 48 }: { size?: number }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      {/* \uFE0E asks for the plain symbol instead of the emoji */}
      <Text allowFontScaling={false} style={{ fontSize: size * 0.55, color: colors.white }}>
        {'\u2696\uFE0E'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: colors.green500,
    alignItems: 'center',
    justifyContent: 'center',
  },
});