import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import CallButton from './CallButton';
import { site } from '../config/site';

export default function Layout() {
  return (
    <>
      <Header name={site.name} links={site.links} />
      <div className="mx-auto max-w-6xl px-4">
        <Outlet />
      </div>
      <Footer {...site} />
      <CallButton phone={site.phone} />
    </>
  );
}
