import { Alert } from 'react-native';
import { router } from 'expo-router';
import AuthCard, { Field } from '../../components/AuthCard';
import { apiFetch } from '../../services/api';

const fields: Field[] = [
  { name: 'name', label: 'Full Name', autoCapitalize: 'words' },
  { name: 'cnic', label: 'CNIC', keyboardType: 'number-pad', maxLength: 13, placeholder: '13 digits, no dashes' },
  { name: 'phone', label: 'Phone', keyboardType: 'phone-pad' },
  { name: 'email', label: 'Email', optional: true, keyboardType: 'email-address', autoCapitalize: 'none' },
  { name: 'address', label: 'Address', optional: true },
  { name: 'password', label: 'Password', secureTextEntry: true },
];

export default function SignUp() {
  return (
    <AuthCard title="Sign Up" fields={fields} footer="Already a user?" linkText="Sign in" href="/login"
      onSubmit={async (v) => {
        await apiFetch('/users/register', v);
        Alert.alert('Account created', 'You can now sign in.');
        router.replace('/login');
      }} />
  );
}