import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';

export default function Logo({ size = 48 }: { size?: number }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      <MaterialDesignIcons name="scale-balance" size={size * 0.6} color={colors.white} /> 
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