import { useState } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../constants/theme';
import { BASE } from '../../services/api';
import { useParcels } from '../../services/parcels';

export default function ParcelDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { parcels, loading, error, token } = useParcels();
  const [busy, setBusy] = useState(false);
  const p = parcels.find((x) => String(x.id) === id);

  const generatePdf = async () => {
    setBusy(true);
    try {
      const file = await File.downloadFileAsync(
        `${BASE}/users/my-parcels/${id}/pdf`,
        new File(Paths.cache, `parcel-${id}.pdf`),
        { headers: { Authorization: `Bearer ${token}` }, idempotent: true }
      );
      await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    } catch {
      Alert.alert('Could not generate the PDF', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const rows = p && [
    ['Khasra', p.khasraNumber], ['Khata', p.khataNumber], ['Khewat', p.khewatNumber],
    ['Mauza', p.mauza], ['Tehsil', p.tehsil], ['District', p.district],
    ['Area', `${p.area} ${p.areaUnit}`], ['Land use', p.landUse], ['Status', p.status],
  ];

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <Stack.Screen options={{ headerShown: true, title: 'Parcel Details', headerBackButtonDisplayMode: 'minimal' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {!rows && <Text style={styles.label}>{loading ? 'Loading...' : error || 'Parcel not found.'}</Text>}
        {rows?.filter(([, value]) => value).map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </ScrollView>
      {p && (
        <Pressable style={styles.button} onPress={generatePdf} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? 'Generating...' : 'Generate PDF'}</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green50 },
  content: { padding: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.green100 },
  label: { fontFamily: fonts.regular, color: colors.green700 },
  value: { flexShrink: 1, textAlign: 'right', fontFamily: fonts.semibold, color: colors.green900 },
  button: { margin: 20, backgroundColor: colors.green500, borderRadius: 10, padding: 14, alignItems: 'center' },
  buttonText: { fontFamily: fonts.semibold, color: colors.white },
});