import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DashboardCard from '../components/DashboardCard';
import Logo from '../components/Logo';
import { colors, fonts } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { token } = useAuth();

  const openMyLand = () => router.push(token ? '/my-land' : '/login');
  const openProfile = () => router.push(token ? '/profile' : '/login');
  const openTransfer = () => router.push(token ? '/transfer' : '/login');
  const openHistory = () => router.push(token ? '/history' : '/login');

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Logo />
        <Text style={styles.heading}>Land Records System</Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        <DashboardCard title="Verify" icon="shield-checkmark" color={colors.green700} onPress={() => router.push('/verify')} />
        <DashboardCard title="My Land" icon="map" color={colors.red} onPress={openMyLand} />
        <DashboardCard title="Transfer" icon="swap-horizontal" color={colors.green500} onPress={openTransfer} />
        <DashboardCard title="History" icon="time" color={colors.green900} onPress={openHistory} />
        <DashboardCard title="Profile" icon="person" color={colors.yellow} textColor={colors.green900} onPress={openProfile} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green50 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    backgroundColor: colors.green100,
  },
  heading: { flexShrink: 1, fontFamily: fonts.semibold, fontSize: 22, color: colors.green900 },
  grid: {
    flexGrow: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    justifyContent: 'space-between',
    rowGap: 20,
    padding: 20,
  },
});