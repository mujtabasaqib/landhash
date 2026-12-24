import { router } from 'expo-router';
import AuthCard, { Field } from '../../components/AuthCard';
import { useAuth } from '../../context/AuthContext';

const fields: Field[] = [
  { name: 'cnic', label: 'CNIC', keyboardType: 'number-pad', maxLength: 15, placeholder: '13 digits' },
  { name: 'password', label: 'Password', secureTextEntry: true },
];

export default function Login() {
  const { login } = useAuth();

  return (
    <AuthCard title="Log In" fields={fields} footer="New user?" linkText="Sign up" href="/signup"
      onSubmit={async (v) => {
        await login(v.cnic, v.password);
        router.dismissTo('/dashboard');
      }} />
  );
}