import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

interface Party {
  address: string;
  name: string | null;
  cnic: string | null;
}

interface HistoryEvent {
  type: 'REGISTERED' | 'TRANSFERRED';
  from: Party | null;
  to: Party;
  txHash: string;
  timestamp: string;
}

interface ParcelHistory {
  khasraNumber: string;
  currentOwner: Party;
  ownerConsistent: boolean;
  history: HistoryEvent[];
}

const label = (p: Party) =>
  p.name
    ? `${p.name} (${p.cnic})`
    : `Unregistered wallet ${p.address.slice(0, 6)}…${p.address.slice(-4)}`;

export default function ParcelHistoryScreen() {
  const { token } = useAuth();
  const [khasra, setKhasra] = useState('');
  const [result, setResult] = useState<ParcelHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!token) return <Redirect href="/login" />;

  const handleSubmit = async () => {
    if (loading) return;
    setError('');
    setResult(null);
    if (!khasra.trim()) return setError('Please enter a Khasra number.');

    setLoading(true);
    try {
      const path = `/parcels/history?khasraNumber=${encodeURIComponent(khasra.trim())}`;
      setResult(await apiFetch(path, undefined, token));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <Stack.Screen options={{ headerShown: true, title: 'Parcel History', headerBackButtonDisplayMode: 'minimal' }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Khasra Number</Text>
          <TextInput
            style={styles.input}
            placeholder="123/456"
            placeholderTextColor="#8a9a91"
            accessibilityLabel="Khasra Number"
            autoCorrect={false}
            returnKeyType="search"
            value={khasra}
            onChangeText={setKhasra}
            onSubmitEditing={handleSubmit}
          />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Pressable accessibilityRole="button" style={[styles.button, loading && styles.disabled]} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Loading...' : 'View History'}</Text>
          </Pressable>
        </View>

        {result && !result.ownerConsistent && (
          <Text style={[styles.card, styles.error]}>
            History does not match the current owner on the blockchain: {label(result.currentOwner)}
          </Text>
        )}

        {result && [...result.history].reverse().map((ev, i) => (
          <View key={`${ev.txHash}-${ev.type}`} style={[styles.card, styles.event]}>
            <Text style={styles.title}>{ev.type === 'REGISTERED' ? 'Registered' : 'Transferred'}</Text>
            {i === 0 && result.ownerConsistent && <Text style={styles.badge}>Current owner</Text>}
            {ev.from && <Text style={styles.text}>From: {label(ev.from)}</Text>}
            <Text style={styles.text}>{ev.from ? 'To' : 'Owner'}: {label(ev.to)}</Text>
            <Text style={styles.meta}>{new Date(ev.timestamp).toLocaleString()}</Text>
            <Text style={styles.meta} selectable>Tx: {ev.txHash}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green50 },
  content: { padding: 20, gap: 16 },
  card: { gap: 10, padding: 20, borderRadius: 16, backgroundColor: colors.white },
  event: { gap: 4, borderLeftWidth: 4, borderLeftColor: colors.green500 },
  title: { fontFamily: fonts.semibold, color: colors.green900 },
  input: { borderWidth: 1, borderColor: colors.green100, borderRadius: 10, padding: 12, fontFamily: fonts.regular, color: colors.green900 },
  button: { padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: colors.green700 },
  disabled: { opacity: 0.6 },
  buttonText: { fontFamily: fonts.semibold, color: colors.white },
  error: { fontFamily: fonts.regular, color: colors.red },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.green100, fontFamily: fonts.semibold, fontSize: 12, color: colors.green700 },
  text: { fontFamily: fonts.regular, color: colors.green900 },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.green700 },
});