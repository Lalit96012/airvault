import { useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';

export default function RegisterForm({ onSuccess }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', businessName: '', password: '' });
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFields({});
    try {
      await register({ ...form, businessName: form.businessName || undefined });
      onSuccess?.();
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-4">
      <Input label="Full name" autoComplete="name" required value={form.name} onChange={set('name')} error={fields.name} />
      <Input label="Email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} error={fields.email} />
      <Input label="Business name (optional)" autoComplete="organization" value={form.businessName} onChange={set('businessName')} error={fields.businessName} />
      <Input label="Password (at least 10 characters)" type="password" autoComplete="new-password" required minLength={10} maxLength={72} value={form.password} onChange={set('password')} error={fields.password} />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</Button>
    </form>
  );
}
