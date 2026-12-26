import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

const emptyForm = { buyerName: '', buyerCnic: '', khasraNumber: '', transferPrice: '' };

const formatCnic = (value: string) => {
  const d = value.replace(/\D/g, '').slice(0, 13);
  return [d.slice(0, 5), d.slice(5, 12), d.slice(12)].filter(Boolean).join('-');
};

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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green50 },
  flex: { flex: 1 },
  content: { padding: 20 },
  card: { gap: 16, padding: 20, borderRadius: 16, backgroundColor: colors.white },
  field: { gap: 6 },
  label: { fontFamily: fonts.semibold, color: colors.green900 },
  input: { borderWidth: 1, borderColor: colors.green100, borderRadius: 10, padding: 12, fontFamily: fonts.regular, color: colors.green900 },
  error: { fontFamily: fonts.regular, color: colors.red },
  success: { fontFamily: fonts.regular, color: colors.green500 },
  button: { padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: colors.green700 },
  disabled: { opacity: 0.6 },
  buttonText: { fontFamily: fonts.semibold, color: colors.white },
});