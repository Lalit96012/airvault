import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Header({ name, links, actions }) {
  const [open, setOpen] = useState(false);
  const linkCls = ({ isActive }) =>
    `block px-4 py-3 md:px-0 md:py-1 ${isActive ? 'font-semibold text-brand' : ''}`;

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-ink">
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#0e7490" strokeWidth="2.5" strokeLinecap="round">
            <path d="M3 10h14a4 4 0 1 0-4-4M3 16h19a4 4 0 1 1-4 4M3 22h9" />
          </svg>
          {name}
        </Link>
        <button
          type="button"
          className="rounded-md border border-ink/30 px-3 py-1.5 text-sm md:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="site-nav" aria-label="Main" className={`${open ? 'block' : 'hidden'} absolute inset-x-0 top-full border-b border-ink/10 bg-white md:static md:block md:border-0`}>
          <ul className="flex flex-col md:flex-row md:gap-8">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className={linkCls} onClick={() => setOpen(false)}>
                  {l.label}
                </NavLink>
              </li>
            ))}
            {actions}
          </ul>
        </nav>
      </div>
    </header>
  );
}
