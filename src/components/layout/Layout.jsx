import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import useScrollToTop from '../../hooks/useScrollToTop';
import InstallPrompt from '../ui/InstallPrompt';

function Layout() {
  useScrollToTop();
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  return (
    <div className="flex flex-col min-h-screen relative">
      <Header />
      <main
        className={isHomePage ? 'flex-1' : 'flex-1'}
        style={
          isHomePage
            ? undefined
            : { paddingTop: 'var(--header-height, 56px)' }
        }
      >
        <Outlet />
      </main>
      <Footer />
      <InstallPrompt />
    </div>
  );
}

export default Layout;
