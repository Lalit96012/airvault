import { Route, Routes, useNavigate } from 'react-router-dom';
import { AuthActions, LoginForm, RequireAuth, Shell } from '@airvault/ui';

const links = [{ label: 'Dashboard', to: '/' }];

export default function App() {
  const navigate = useNavigate();
  return (
    <Routes>
      <Route element={<Shell name="AirVault Admin" links={links} actions={<AuthActions />} />}>
        <Route
          index
          element={
            <RequireAuth role="admin">
              <main className="py-12">
                <h1 className="text-3xl font-semibold">Admin dashboard</h1>
                <p className="mt-4">Orders, products and customers will appear here.</p>
              </main>
            </RequireAuth>
          }
        />
        <Route path="login" element={<main className="py-12"><h1 className="mb-6 text-3xl font-semibold">Admin log in</h1><LoginForm onSuccess={() => navigate('/')} /></main>} />
      </Route>
    </Routes>
  );
}
