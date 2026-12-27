import React, { useState, useEffect, lazy, Suspense } from 'react';
import CustomerMenuView from './views/CustomerMenuView';
import { subscribeAdminAuth } from './utils/firebase';

const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const AdminLogin = lazy(() => import('./admin/AdminLogin'));

function AdminLoader({ text = 'Loading Admin Portal...' }) {
  return (
    <div className="min-h-screen bg-[#08090d] flex items-center justify-center text-zinc-400 text-sm">
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <span>{text}</span>
      </div>
    </div>
  );
}

export default function App() {
  const parseCurrentRoute = () => {
    if (typeof window === 'undefined') return 'customer';

    const path = window.location.pathname;
    const hash = window.location.hash;

    if (path.includes('/admin') || hash.includes('admin')) {
      return 'admin';
    }

    return 'customer';
  };

  const [view, setView] = useState(parseCurrentRoute);
  const [adminUser, setAdminUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    if (view !== 'admin') {
      setCheckingAuth(false);
      return;
    }

    setCheckingAuth(true);
    const unsub = subscribeAdminAuth((user) => {
      setAdminUser(user);
      setCheckingAuth(false);
    });

    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [view]);

  const handleLogout = async () => {
    try {
      const { api } = await import('./utils/api');
      await api.logout();
    } catch {
      // ignore
    }
    setAdminUser(null);
  };

  useEffect(() => {
    const handleLocationChange = () => {
      setView(parseCurrentRoute());
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }

    if (view === 'admin') {
      document.title = 'Olivea Cafe And Restaurant | Admin Portal';
      robotsMeta.content = 'noindex, nofollow';
    } else {
      document.title = 'Olivea Cafe And Restaurant | Digital Menu Card';
      robotsMeta.content = 'index, follow';
    }
  }, [view]);

  const navigateToAdmin = () => {
    window.history.pushState(null, '', '#admin');
    setView('admin');
  };

  const navigateToCustomer = () => {
    window.history.pushState(null, '', '/');
    setView('customer');
  };

  // 1. OWNER ADMIN VIEW (/admin or #admin) - lazy loaded only when visited
  if (view === 'admin') {
    if (checkingAuth) {
      return <AdminLoader text="Verifying Firebase session..." />;
    }

    if (!adminUser) {
      return (
        <Suspense fallback={<AdminLoader />}>
          <AdminLogin
            onLoginSuccess={(user) => setAdminUser(user)}
            onBackToMenu={navigateToCustomer}
          />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<AdminLoader />}>
        <AdminDashboard
          onLogout={handleLogout}
          onViewCustomerMenu={navigateToCustomer}
        />
      </Suspense>
    );
  }

  // 2. CUSTOMER MENU (Fast initial load, zero admin/auth code bundled)
  return (
    <CustomerMenuView onNavigateAdmin={navigateToAdmin} />
  );
}
