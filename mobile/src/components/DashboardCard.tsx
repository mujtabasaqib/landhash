import { Ionicons } from '@react-native-vector-icons/ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { colors, fonts } from '../constants/theme';

type Props = {
  title: string;
  color: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  textColor?: string;
  onPress?: () => void;
};

export default function DashboardCard({ title, color, icon, textColor = colors.white, onPress }: Props) {
  const { width } = useWindowDimensions();
  const size = Math.floor((width - 60) / 2);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width: size, height: size, backgroundColor: color, opacity: pressed ? 0.8 : 1 }]}
    >
      <Ionicons name={icon} size={112} color={textColor} style={styles.icon} />
      <Text style={[styles.title, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, overflow: 'hidden' },
  title: { fontFamily: fonts.semibold, fontSize: 18 },
  icon: { position: 'absolute', right: -18, bottom: -18, opacity: 0.25 },
});