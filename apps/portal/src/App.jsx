import { Route, Routes, useNavigate } from 'react-router-dom';
import { AuthActions, LoginForm, RequireAuth, Shell, useAuth } from '@airvault/ui';

const links = [{ label: 'My account', to: '/' }];

function Dashboard() {
  const { user } = useAuth();
  return (
    <main className="py-12">
      <h1 className="text-3xl font-semibold">Welcome, {user.name}</h1>
      <dl className="mt-6 space-y-1">
        <div><dt className="inline font-medium">Email: </dt><dd className="inline">{user.email}</dd></div>
        {user.businessName && <div><dt className="inline font-medium">Business: </dt><dd className="inline">{user.businessName}</dd></div>}
      </dl>
    </main>
  );
}

export default function App() {
  const navigate = useNavigate();
  return (
    <Routes>
      <Route element={<Shell name="AirVault Account" links={links} actions={<AuthActions />} />}>
        <Route index element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="login" element={<main className="py-12"><h1 className="mb-6 text-3xl font-semibold">Log in</h1><LoginForm onSuccess={() => navigate('/')} /></main>} />
      </Route>
    </Routes>
  );
}
