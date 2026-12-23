import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Logo from '../components/Logo';
import { colors, fonts } from '../constants/theme';

export default function Splash() {
  useEffect(() => {
    const timer = setTimeout(() => router.replace('/dashboard'), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <Logo size={96} />
      <Text style={styles.title}>Land Records System</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.green900,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  title: { fontFamily: fonts.semibold, fontSize: 26, color: colors.white },
});