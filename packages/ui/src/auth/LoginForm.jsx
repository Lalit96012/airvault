import { useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';

export default function LoginForm({ onSuccess }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-4">
      <Input label="Email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
      <Input label="Password" type="password" autoComplete="current-password" required value={form.password} onChange={set('password')} />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</Button>
    </form>
  );
}
