import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext.jsx';
import LoginForm from '../auth/LoginForm.jsx';
import RequireAuth from '../auth/RequireAuth.jsx';

const json = (status, body) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

afterEach(() => vi.unstubAllGlobals());

test('LoginForm shows the server error and sends credentials', async () => {
  const fetchMock = vi.fn((url) => (url.endsWith('/auth/me') ? json(401, {}) : json(401, { error: 'Invalid email or password.' })));
  vi.stubGlobal('fetch', fetchMock);
  render(<MemoryRouter><AuthProvider><LoginForm /></AuthProvider></MemoryRouter>);
  await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
  await userEvent.type(screen.getByLabelText('Password'), 'wrong-password');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  const call = fetchMock.mock.calls.find(([u]) => u.endsWith('/auth/login'));
  expect(call[1].credentials).toBe('include');
});

test('RequireAuth redirects guests and blocks the wrong role', async () => {
  vi.stubGlobal('fetch', vi.fn(() => json(401, {})));
  const { unmount } = render(
    <MemoryRouter initialEntries={['/private']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/private" element={<RequireAuth><p>Secret</p></RequireAuth>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
  expect(await screen.findByText('Login page')).toBeInTheDocument();
  unmount();

  vi.stubGlobal('fetch', vi.fn(() => json(200, { user: { id: '1', name: 'Sam', role: 'customer' } })));
  render(
    <MemoryRouter><AuthProvider><RequireAuth role="admin"><p>Admin</p></RequireAuth></AuthProvider></MemoryRouter>,
  );
  expect(await screen.findByRole('alert')).toBeInTheDocument();
  expect(screen.queryByText('Admin')).toBeNull();
});
