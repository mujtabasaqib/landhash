import { Redirect, Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

const emptyForm = { buyerName: '', buyerCnic: '', khasraNumber: '', transferPrice: '' };

interface TransferRequest {
  id: number;
  status: 'INITIATED' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  transferPrice: string | null;
  rejectionReason: string | null;
  createdAt: string;
  buyer: { name: string; cnic: string };
  parcel: { khasraNumber: string };
}

const formatCnic = (value: string) => {
  const d = value.replace(/\D/g, '').slice(0, 13);
  return [d.slice(0, 5), d.slice(5, 12), d.slice(12)].filter(Boolean).join('-');
};

const formatPrice = (price: string | null) =>
  price === null ? '—' : `Rs. ${Number(price).toLocaleString()}`;

function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#8a9a91" accessibilityLabel={label} {...props} />
    </View>
  );
}

export default function Transfer() {
  const { token } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch('/users/parcels/transfer/mine', undefined, token);
      setRequests(data.requests);
      setListError('');
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setListLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  if (!token) return <Redirect href="/login" />;

  const setField = (name: keyof typeof emptyForm) => (value: string) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (Object.values(form).some((v) => !v.trim())) return setError('Please fill in all fields.');
    if (form.buyerCnic.length !== 15) return setError('CNIC must have 13 digits.');

    setLoading(true);
    try {
      await apiFetch('/parcels/transfer', form, token);
      setSuccess('Land parcel transfer request initiated successfully.');
      setForm(emptyForm);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <Stack.Screen options={{ headerShown: true, title: 'Transfer Parcel', headerBackButtonDisplayMode: 'minimal' }} />
      <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={100}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Field label="Buyer Name" placeholder="Muhammad Faisal" value={form.buyerName} onChangeText={setField('buyerName')} autoCapitalize="words" />
            <Field label="Buyer CNIC" placeholder="XXXXX-XXXXXXX-X" value={form.buyerCnic} onChangeText={(v) => setField('buyerCnic')(formatCnic(v))} keyboardType="number-pad" />
            <Field label="Khasra Number" placeholder="123/456" value={form.khasraNumber} onChangeText={setField('khasraNumber')} autoCorrect={false} />
            <Field label="Transfer Price (PKR)" placeholder="3000000" value={form.transferPrice} onChangeText={(v) => setField('transferPrice')(v.replace(/\D/g, ''))} keyboardType="number-pad" />

            {!!error && <Text style={styles.error}>{error}</Text>}
            {!!success && <Text style={styles.success}>{success}</Text>}

            <Pressable accessibilityRole="button" style={[styles.button, loading && styles.disabled]} onPress={handleSubmit} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? 'Transferring...' : 'Transfer Parcel'}</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>My Transfer Requests</Text>
              <Text style={styles.meta}>{requests.length} record{requests.length !== 1 ? 's' : ''}</Text>
            </View>

            {!!listError && <Text style={styles.error}>{listError}</Text>}
            {listLoading && <Text style={styles.meta}>Loading...</Text>}
            {!listLoading && !listError && requests.length === 0 && <Text style={styles.meta}>No transfer requests yet.</Text>}

            {requests.map((r) => (
              <View key={r.id} style={styles.item}>
                <View style={styles.row}>
                  <Text style={styles.label}>Khasra {r.parcel.khasraNumber}</Text>
                  <Text style={[styles.badge, r.status === 'REJECTED' && styles.badgeRed, (r.status === 'APPROVED' || r.status === 'COMPLETED') && styles.badgeGreen]}>
                    {r.status.replace('_', ' ')}
                  </Text>
                </View>
                <Text style={styles.text}>Buyer: {r.buyer.name}</Text>
                <Text style={styles.text}>Price: {formatPrice(r.transferPrice)}</Text>
                {r.status === 'REJECTED' && !!r.rejectionReason && <Text style={styles.error}>Reason: {r.rejectionReason}</Text>}
                <Text style={styles.meta}>Requested: {new Date(r.createdAt).toLocaleDateString()}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green50 },
  flex: { flex: 1 },
  content: { padding: 20, gap: 16 },
  card: { gap: 16, padding: 20, borderRadius: 16, backgroundColor: colors.white },
  field: { gap: 6 },
  label: { fontFamily: fonts.semibold, color: colors.green900 },
  input: { borderWidth: 1, borderColor: colors.green100, borderRadius: 10, padding: 12, fontFamily: fonts.regular, color: colors.green900 },
  error: { fontFamily: fonts.regular, color: colors.red },
  success: { fontFamily: fonts.regular, color: colors.green500 },
  button: { padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: colors.green700 },
  disabled: { opacity: 0.6 },
  buttonText: { fontFamily: fonts.semibold, color: colors.white },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  item: { gap: 4, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.green100 },
  text: { fontFamily: fonts.regular, color: colors.green900 },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.green700 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: '#eeeeee', fontFamily: fonts.semibold, fontSize: 12, color: '#555555' },
  badgeGreen: { backgroundColor: colors.green100, color: colors.green700 },
  badgeRed: { backgroundColor: '#fbeae8', color: colors.red },
});