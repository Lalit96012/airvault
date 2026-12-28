import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import CallButton from './CallButton.jsx';
import { site } from '../config/site.js';

export default function Shell({ name = site.name, links, actions, isPublic = false }) {
  return (
    <>
      <Header name={name} links={links} actions={actions} />
      <div className="mx-auto max-w-6xl px-4">
        <Outlet />
      </div>
      {isPublic && <Footer {...site} />}
      {isPublic && <CallButton phone={site.phone} />}
    </>
  );
}
