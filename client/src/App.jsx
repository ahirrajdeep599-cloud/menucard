import React, { useState, useEffect } from 'react';
import CustomerMenuView from './views/CustomerMenuView';
import AdminDashboard from './admin/AdminDashboard';
import AdminLogin from './admin/AdminLogin';
import { api } from './utils/api';
import { subscribeAdminAuth } from './utils/firebase';

export default function App() {
  // Parse route: 'customer' | 'admin'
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

  // Subscribe to Firebase Auth state for Owner Admin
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
      await api.logout();
    } catch {
      // ignore
    }
    setAdminUser(null);
  };

  // Listen to browser navigation changes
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

  // Set document title & metadata based on active view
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

  // 1. OWNER ADMIN VIEW (/admin or #admin)
  if (view === 'admin') {
    if (checkingAuth) {
      return (
        <div className="min-h-screen bg-[#08090d] flex items-center justify-center text-zinc-400 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <span>Verifying Firebase session...</span>
          </div>
        </div>
      );
    }

    if (!adminUser) {
      return (
        <AdminLogin
          onLoginSuccess={(user) => setAdminUser(user)}
          onBackToMenu={navigateToCustomer}
        />
      );
    }

    return (
      <AdminDashboard
        onLogout={handleLogout}
        onViewCustomerMenu={navigateToCustomer}
      />
    );
  }

  // 2. CUSTOMER MENU (With Show-to-Waiter Selection)
  return (
    <CustomerMenuView onNavigateAdmin={navigateToAdmin} />
  );
}
