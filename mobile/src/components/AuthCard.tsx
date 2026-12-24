import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Link, Stack } from 'expo-router';
import { colors, fonts } from '../constants/theme';
import Logo from './Logo';

export type Field = TextInputProps & { name: string; label: string; optional?: boolean };

type Props = {
  title: string;
  fields: Field[];
  footer: string;
  linkText: string;
  href: '/login' | '/signup';
  onSubmit: (values: Record<string, string>) => Promise<void>;
};

export default function AuthCard({ title, fields, footer, linkText, href, onSubmit }: Props) {
  const [values, setValues] = useState<Record<string, string>>(
    () => Object.fromEntries(fields.map((f) => [f.name, '']))
  );
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const missing = fields.find((f) => !f.optional && !values[f.name].trim());
    if (missing) return setError(`${missing.label} is required`);
    if (!/^(\d{13}|\d{5}-\d{7}-\d)$/.test(values.cnic)) return setError('Enter a valid CNIC');
    setError('');
    setLoading(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.header}>
            <Logo size={64} />
            <Text style={styles.title}>{title}</Text>
          </View>

          {fields.map(({ name, label, optional, ...input }) => (
            <View key={name}>
              <Text style={styles.label}>{label}{optional ? ' (optional)' : ''}</Text>
              <TextInput
                {...input}
                style={styles.input}
                value={values[name]}
                onChangeText={(text) => setValues((v) => ({ ...v, [name]: text }))}
              />
            </View>
          ))}

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable style={styles.button} onPress={submit} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Please wait...' : title}</Text>
          </Pressable>

          <Text style={styles.footer}>
            {footer}{' '}
            <Link href={href} replace style={styles.link}>{linkText}</Link>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green50 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingVertical: 48 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 20, gap: 14 },
  header: { alignItems: 'center', gap: 10 },
  title: { fontFamily: fonts.semibold, fontSize: 22, color: colors.green900 },
  label: { fontFamily: fonts.semibold, color: colors.green700, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colors.green100, borderRadius: 10, padding: 12, fontFamily: fonts.regular, color: colors.green900 },
  error: { fontFamily: fonts.regular, color: colors.red },
  button: { backgroundColor: colors.green500, borderRadius: 10, padding: 14, alignItems: 'center' },
  buttonText: { fontFamily: fonts.semibold, color: colors.white },
  footer: { textAlign: 'center', fontFamily: fonts.regular, color: colors.green900 },
  link: { fontFamily: fonts.semibold, color: colors.green500 },
});