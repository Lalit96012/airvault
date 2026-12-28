import { Route, Routes, useNavigate } from 'react-router-dom';
import { AuthActions, LoginForm, RegisterForm, Shell, site } from '@airvault/ui';

const PORTAL_URL = import.meta.env.VITE_PORTAL_URL || 'http://localhost:5174';
const page = (title, body) => (
  <main className="py-12">
    <h1 className="text-3xl font-semibold">{title}</h1>
    {body ?? <p className="mt-4">This page is a placeholder.</p>}
  </main>
);

export default function App() {
  const navigate = useNavigate();
  const toHome = () => navigate('/');
  return (
    <Routes>
      <Route element={<Shell isPublic links={site.links} actions={<AuthActions register accountHref={PORTAL_URL} />} />}>
        <Route index element={page('AirVault', <p className="mt-2 max-w-xl">HVAC spare parts for licensed Australian tradespeople.</p>)} />
        <Route path="shop" element={page('Shop')} />
        <Route path="trade" element={page('Trade Account')} />
        <Route path="contact" element={page('Contact')} />
        <Route path="login" element={page('Log in', <div className="mt-6"><LoginForm onSuccess={toHome} /></div>)} />
        <Route path="register" element={page('Create an account', <div className="mt-6"><RegisterForm onSuccess={toHome} /></div>)} />
        <Route path="*" element={page('Page not found')} />
      </Route>
    </Routes>
  );
}
