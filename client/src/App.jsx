import React, { useState, useEffect } from 'react';
import CustomerMenuView from './views/CustomerMenuView';
import AdminDashboard from './admin/AdminDashboard';
import AdminLogin from './admin/AdminLogin';
import WaiterConsole from './views/WaiterConsole';
import KitchenDisplay from './views/KitchenDisplay';
import { api } from './utils/api';

export default function App() {
  // Parse route: 'customer' | 'admin' | 'waiter' | 'kitchen' | 'table'
  const parseCurrentRoute = () => {
    if (typeof window === 'undefined') return { view: 'customer', tableNumber: null };

    const path = window.location.pathname;
    const hash = window.location.hash;

    if (path.startsWith('/waiter') || hash.includes('waiter')) {
      return { view: 'waiter', tableNumber: null };
    }
    if (path.startsWith('/kitchen') || hash.includes('kitchen')) {
      return { view: 'kitchen', tableNumber: null };
    }
    if (path.includes('/admin') || hash.includes('admin')) {
      return { view: 'admin', tableNumber: null };
    }

    // Check table route: /t/:tableId or hash #/t/:tableId or query ?table=...
    const urlParams = new URLSearchParams(window.location.search);

    // Reset table session if ?reset or ?clear passed in URL
    if (urlParams.get('reset') || urlParams.get('clear')) {
      try {
        sessionStorage.removeItem('dd_active_table');
        localStorage.removeItem('dd_active_table');
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, document.title, window.location.origin + '/');
        }
      } catch {}
      return { view: 'customer', tableNumber: null };
    }

    const queryTable = urlParams.get('table') || urlParams.get('t');
    const tableMatch = path.match(/\/t\/([0-9a-zA-Z_-]+)/) || hash.match(/#\/t\/([0-9a-zA-Z_-]+)/);
    const detectedTable = tableMatch ? tableMatch[1] : queryTable;

    if (detectedTable) {
      try {
        sessionStorage.setItem('dd_active_table', detectedTable);
        localStorage.setItem('dd_active_table', detectedTable);
        // Clean URL immediately so address bar always shows the single clean restaurant URL (no /t/4)
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, document.title, window.location.origin + '/');
        }
      } catch {}
      return { view: 'customer', tableNumber: detectedTable };
    }

    // Retrieve active table bound to this device/session if previously scanned
    const savedTable = (typeof window !== 'undefined')
      ? (sessionStorage.getItem('dd_active_table') || localStorage.getItem('dd_active_table'))
      : null;

    return { view: 'customer', tableNumber: savedTable || null };
  };

  const [routeState, setRouteState] = useState(parseCurrentRoute);
  const { view, tableNumber } = routeState;

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check authentication session for Owner Admin
  useEffect(() => {
    const checkSession = async () => {
      if (view !== 'admin') {
        setCheckingAuth(false);
        return;
      }

      setCheckingAuth(true);

      if (typeof window !== 'undefined' && localStorage.getItem('dd_admin_auth') === 'true') {
        setIsAuthenticated(true);
        setCheckingAuth(false);
        return;
      }

      try {
        const res = await api.verifyToken();
        setIsAuthenticated(Boolean(res && res.authenticated));
      } catch (err) {
        setIsAuthenticated(false);
      } finally {
        setCheckingAuth(false);
      }
    };
    checkSession();
  }, [view]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (e) {
      // ignore
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('dd_admin_auth');
    }
    setIsAuthenticated(false);
  };

  // Listen to browser navigation changes
  useEffect(() => {
    const handleLocationChange = () => {
      setRouteState(parseCurrentRoute());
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
      document.title = 'Dining Delight | Admin Portal';
      robotsMeta.content = 'noindex, nofollow';
    } else if (view === 'waiter') {
      document.title = 'Dining Delight | Waiter Console';
      robotsMeta.content = 'noindex, nofollow';
    } else if (view === 'kitchen') {
      document.title = 'Dining Delight | Kitchen Display (KDS)';
      robotsMeta.content = 'noindex, nofollow';
    } else if (tableNumber) {
      document.title = `Table ${tableNumber} • Dining Delight Digital Menu`;
      robotsMeta.content = 'noindex, nofollow';
    } else {
      document.title = 'Dining Delight Multicuisine Restaurant | 100% Pure Veg Menu';
      robotsMeta.content = 'index, follow';
    }
  }, [view, tableNumber]);

  const navigateToAdmin = () => {
    window.history.pushState(null, '', '#admin');
    setRouteState({ view: 'admin', tableNumber: null });
  };

  const navigateToCustomer = () => {
    window.history.pushState(null, '', '/');
    setRouteState({ view: 'customer', tableNumber: null });
  };

  // 1. WAITER CONSOLE ROUTE (/waiter)
  if (view === 'waiter') {
    return (
      <WaiterConsole onBackToMenu={navigateToCustomer} />
    );
  }

  // 2. KITCHEN DISPLAY ROUTE (/kitchen)
  if (view === 'kitchen') {
    return (
      <KitchenDisplay onBackToMenu={navigateToCustomer} />
    );
  }

  // 3. OWNER ADMIN VIEW (/admin or #admin)
  if (view === 'admin') {
    if (checkingAuth) {
      return (
        <div className="min-h-screen bg-[#08090d] flex items-center justify-center text-zinc-400 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <span>Verifying session security...</span>
          </div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <AdminLogin
          onLoginSuccess={() => setIsAuthenticated(true)}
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

  // 4. CUSTOMER MENU (Normal or Table Specific /t/:tableId)
  return (
    <CustomerMenuView
      onNavigateAdmin={navigateToAdmin}
      tableNumber={tableNumber}
    />
  );
}
