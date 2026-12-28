import { NavLink } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Button from '../components/Button.jsx';

export default function AuthActions({ register = false, accountHref }) {
  const { user, logout } = useAuth();
  const cls = 'block px-4 py-3 md:px-0 md:py-1';
  if (!user) {
    return (
      <>
        <li><NavLink to="/login" className={cls}>Log in</NavLink></li>
        {register && <li><NavLink to="/register" className={cls}>Register</NavLink></li>}
      </>
    );
  }
  return (
    <>
      {accountHref && <li><a href={accountHref} className={cls}>My account</a></li>}
      <li className="px-4 py-2 md:px-0 md:py-0"><Button variant="secondary" onClick={logout}>Log out</Button></li>
    </>
  );
}
