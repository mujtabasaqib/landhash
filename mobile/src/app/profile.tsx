import { Ionicons } from '@react-native-vector-icons/ionicons';
import { router, Stack } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.dismissTo('/dashboard');
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: true, title: 'Profile', headerBackButtonDisplayMode: 'minimal' }} />
      <View style={styles.circle}>
        <Ionicons name="person" size={48} color={colors.white} />
      </View>
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.role}>Landowner</Text>
      <Pressable accessibilityRole="button" style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Log Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', padding: 24, gap: 8, backgroundColor: colors.green50 },
  circle: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.green500, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  name: { fontFamily: fonts.semibold, fontSize: 22, color: colors.green900, textAlign: 'center' },
  role: { fontFamily: fonts.regular, color: colors.green700 },
  button: { alignSelf: 'stretch', marginTop: 32, padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: colors.red },
  buttonText: { fontFamily: fonts.semibold, color: colors.white },
});