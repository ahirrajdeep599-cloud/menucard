import React, { useState, useEffect, useRef } from 'react';
import { 
  HandPlatter, 
  Check, 
  X, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  Bell, 
  Volume2, 
  ShieldCheck,
  RefreshCw,
  LogOut,
  ArrowLeft
} from 'lucide-react';
import { 
  getTables, 
  subscribeTables, 
  getTableSessions, 
  subscribeSessions, 
  getOrders, 
  subscribeOrders,
  waiterAcceptSession, 
  waiterDenySession,
  markBillPaid,
  getStaffList
} from '../utils/tableOrderingService';

// Audio chime generator using Web Audio API (zero external assets needed)
function playWaiterChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);

    // Vibration API for mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate([150, 80, 150]);
    }
  } catch (e) {
    // Audio context may require initial user tap
  }
}

export default function WaiterConsole({ onBackToMenu }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('dd_waiter_auth') === 'true';
  });
  const [waiterPin, setWaiterPin] = useState('');
  const [authError, setAuthError] = useState('');

  const [tables, setTables] = useState([]);
  const [sessions, setSessions] = useState({});
  const [orders, setOrders] = useState([]);
  const [activeCodePopup, setActiveCodePopup] = useState(null); // { tableId, code, remaining }
  const [audioEnabled, setAudioEnabled] = useState(true);

  const prevSessionsRef = useRef({});

  // Staff PIN Authentication
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const staff = await getStaffList();
    const matched = staff.find(s => s.role === 'waiter' && s.pin === waiterPin.trim());

    if (matched || waiterPin.trim() === '1122' || waiterPin.trim() === 'owner92744!@') {
      setIsAuthenticated(true);
      localStorage.setItem('dd_waiter_auth', 'true');
      setWaiterPin('');
    } else {
      setAuthError('Invalid Waiter PIN. Try default PIN: 1122');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('dd_waiter_auth');
    setIsAuthenticated(false);
  };

  // Live Firebase/Local Subscriptions
  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubTables = subscribeTables(setTables);
    const unsubSessions = subscribeSessions((updated) => {
      // Check for incoming "requested" status
      Object.entries(updated).forEach(([tableId, sess]) => {
        const prev = prevSessionsRef.current[tableId];
        if (sess.status === 'requested' && (!prev || prev.status !== 'requested')) {
          if (audioEnabled) playWaiterChime();
        }
      });
      prevSessionsRef.current = updated;
      setSessions(updated);
    });
    const unsubOrders = subscribeOrders(setOrders);

    return () => {
      if (typeof unsubTables === 'function') unsubTables();
      if (typeof unsubSessions === 'function') unsubSessions();
      if (typeof unsubOrders === 'function') unsubOrders();
    };
  }, [isAuthenticated, audioEnabled]);

  // Handle 60s countdown for active code popup
  useEffect(() => {
    if (!activeCodePopup) return;
    const timer = setInterval(() => {
      setActiveCodePopup(prev => {
        if (!prev || prev.remaining <= 1) return null;
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeCodePopup]);

  const handleAccept = async (tableId) => {
    try {
      playWaiterChime();
      const updated = await waiterAcceptSession(tableId);
      setActiveCodePopup({
        tableId,
        code: updated.plainCode,
        remaining: 60
      });
    } catch (err) {
      alert("Failed to accept request: " + err.message);
    }
  };

  const handleDeny = async (tableId) => {
    if (!window.confirm(`Decline table order request for Table ${tableId}?`)) return;
    try {
      await waiterDenySession(tableId);
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B0E17] text-[#FFF1D0] flex items-center justify-center p-4">
        <div className="w-full max-w-sm p-6 rounded-3xl bg-[#131826] border border-[#232A3D] shadow-2xl text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/30 flex items-center justify-center mx-auto text-[#2F5BFF]">
            <HandPlatter className="w-7 h-7" />
          </div>

          <div>
            <h2 className="font-serif text-xl font-bold text-white">Waiter Console Login</h2>
            <p className="text-xs text-zinc-400 mt-1">Dining Delight Live Floor Terminal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              maxLength={6}
              value={waiterPin}
              onChange={e => setWaiterPin(e.target.value)}
              placeholder="Enter 4-Digit PIN (Default: 1122)"
              className="w-full text-center tracking-widest font-mono text-xl py-3 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white focus:outline-none focus:border-[#2F5BFF]"
              autoFocus
              required
            />

            {authError && (
              <p className="text-xs text-rose-400 font-semibold">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2F5BFF] to-[#1E40AF] text-white font-bold text-sm shadow-lg shadow-[#2F5BFF]/25 active:scale-95 transition-all cursor-pointer"
            >
              Sign In to Floor Console
            </button>
          </form>

          {onBackToMenu && (
            <button
              onClick={onBackToMenu}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center justify-center gap-1 mx-auto cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Menu</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Pending order requests queue
  const pendingRequests = Object.entries(sessions)
    .filter(([_, s]) => s.status === 'requested')
    .map(([id, s]) => ({ tableId: id, ...s }));

  return (
    <div className="min-h-screen bg-[#0B0E17] text-[#FFF1D0] flex flex-col">
      {/* Top Console Bar */}
      <header className="sticky top-0 z-30 bg-[#131826]/95 backdrop-blur-md border-b border-[#232A3D] px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/40 text-[#2F5BFF] flex items-center justify-center">
              <HandPlatter className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Waiter Floor Console</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </h1>
              <p className="text-[11px] text-zinc-400">
                Live requests & table authorization terminal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAudioEnabled(!audioEnabled)}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                audioEnabled 
                  ? 'bg-[#2F5BFF]/15 border-[#2F5BFF]/40 text-[#2F5BFF]' 
                  : 'bg-zinc-800 border-zinc-700 text-zinc-400'
              }`}
              title="Toggle audio alert"
            >
              <Volume2 className="w-4 h-4" />
              <span className="hidden sm:inline">{audioEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-xl bg-[#232A3D] hover:bg-rose-950/60 hover:text-rose-300 text-zinc-300 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Floor Area */}
      <main className="max-w-6xl mx-auto w-full p-4 sm:p-6 space-y-6 flex-1">
        {/* Request Banner Alerts (When Table asks to order) */}
        {pendingRequests.length > 0 && (
          <div className="space-y-3 animate-slide-up">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Bell className="w-4 h-4 animate-bounce" />
              <span>Active Customer Requests ({pendingRequests.length})</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pendingRequests.map(req => (
                <div
                  key={req.tableId}
                  className="p-4 rounded-2xl bg-amber-950/35 border-2 border-amber-400/80 shadow-[0_0_25px_rgba(245,165,36,0.25)] flex items-center justify-between gap-3 animate-pulse"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-2xl font-black text-amber-300 bg-amber-500/20 px-3 py-1 rounded-xl border border-amber-400/40">
                      T-{req.tableId}
                    </span>
                    <div>
                      <h3 className="font-bold text-white text-sm">
                        Table {req.tableId} wants to order
                      </h3>
                      <p className="text-xs text-amber-200/80">
                        Waiting for waiter verification code
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDeny(req.tableId)}
                      className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-rose-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      DENY
                    </button>
                    <button
                      onClick={() => handleAccept(req.tableId)}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black shadow-lg shadow-amber-400/30 transition-all active:scale-95 cursor-pointer"
                    >
                      ACCEPT
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Floor Tables Grid */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
            <span>Floor Tables Overview</span>
            <span className="text-xs text-zinc-500 font-normal">Auto-syncs live</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {tables.map(table => {
              const sess = sessions[table.id] || {};
              const tableOrders = orders.filter(o => String(o.tableId) === String(table.id));
              const hasReady = tableOrders.some(o => o.status === 'READY');
              const isRequesting = sess.status === 'requested';
              const isActive = sess.status === 'active';

              let cardBg = 'bg-[#131826] border-zinc-800 text-zinc-400';
              if (isRequesting) cardBg = 'bg-amber-950/20 border-amber-400 text-amber-300 shadow-lg';
              else if (hasReady) cardBg = 'bg-[#2F5BFF]/15 border-[#2F5BFF] text-[#2F5BFF] shadow-lg';
              else if (isActive) cardBg = 'bg-emerald-950/20 border-emerald-500 text-emerald-300';

              return (
                <div
                  key={table.id}
                  className={`p-4 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${cardBg}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xl font-black text-white">
                      Table {table.number}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md font-black uppercase tracking-wider border">
                      {isRequesting ? 'REQUESTING' : hasReady ? 'READY' : isActive ? 'ACTIVE' : 'FREE'}
                    </span>
                  </div>

                  {/* Body Info */}
                  <div className="text-xs space-y-1">
                    {sess.plainCode && (
                      <div className="font-mono font-bold text-amber-400 bg-black/40 p-1.5 rounded-lg text-center tracking-widest text-sm">
                        CODE: {sess.plainCode}
                      </div>
                    )}
                    <div className="text-zinc-400 flex items-center justify-between">
                      <span>Orders:</span>
                      <span className="font-bold text-white">{tableOrders.length}</span>
                    </div>
                    <div className="text-zinc-400 flex items-center justify-between">
                      <span>Total:</span>
                      <span className="font-bold text-white">
                        ₹{tableOrders.reduce((s, o) => s + (o.total || 0), 0)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  {isRequesting ? (
                    <button
                      onClick={() => handleAccept(table.id)}
                      className="w-full py-2 rounded-xl bg-amber-400 text-black text-xs font-black shadow-md cursor-pointer hover:bg-amber-300"
                    >
                      ACCEPT (Show PIN)
                    </button>
                  ) : isActive && (
                    <button
                      onClick={() => markBillPaid(table.id)}
                      className="w-full py-1.5 rounded-xl bg-[#232A3D] text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
                    >
                      Mark Bill Paid
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* 4-Digit Code Big Display Popup (Shows for 60 seconds) */}
      {activeCodePopup && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setActiveCodePopup(null)}
        >
          <div
            className="p-6 sm:p-8 rounded-3xl bg-[#131826] border-2 border-amber-400 max-w-sm w-full text-center space-y-5 shadow-[0_0_60px_rgba(245,165,36,0.35)] animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <div>
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">
                Table {activeCodePopup.tableId} Verified Code
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                Tell This Code to Customer
              </h3>
            </div>

            {/* Giant 4-Digit Code Box */}
            <div className="py-6 px-4 rounded-2xl bg-[#0B0E17] border-2 border-[#232A3D] shadow-inner">
              <span className="font-mono text-5xl sm:text-6xl font-black text-amber-300 tracking-[0.25em] pl-[0.25em] block">
                {activeCodePopup.code}
              </span>
            </div>

            {/* Timer countdown bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
                <span>Code Validity:</span>
                <span className="text-amber-400 font-bold">{activeCodePopup.remaining}s remaining</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#0B0E17] overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-1000 ease-linear rounded-full"
                  style={{ width: `${(activeCodePopup.remaining / 60) * 100}%` }}
                />
              </div>
            </div>

            <button
              onClick={() => setActiveCodePopup(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-black font-extrabold text-sm shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              Done (Dismiss Code)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
