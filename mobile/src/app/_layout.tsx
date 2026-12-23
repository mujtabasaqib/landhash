import { DMSans_400Regular, DMSans_600SemiBold, useFonts } from '@expo-google-fonts/dm-sans';
import { Stack } from 'expo-router';

export default function RootLayout() {
  const [loaded, error] = useFonts({ DMSans_400Regular, DMSans_600SemiBold });
  if (!loaded && !error) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}
