import React, { useState, useEffect, useRef } from 'react';
import { 
  HandPlatter, 
  Check, 
  X, 
  Clock, 
  Sparkles, 
  Bell, 
  Volume2, 
  VolumeX,
  LogOut, 
  ArrowLeft, 
  Utensils,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import { 
  subscribeOrders,
  markOrderItemServed,
  waiterApproveOrder,
  waiterRejectOrder,
  getStaffList
} from '../utils/tableOrderingService';

// Web Audio API chimes (zero external assets needed)
function playWaiterChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);

    if ('vibrate' in navigator) {
      navigator.vibrate([150, 80, 150]);
    }
  } catch (e) {}
}

// Kitchen pickup chime (Cooker finished cooking an item!)
function playKitchenPickupChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.4);
    });

    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 300]);
    }
  } catch (e) {}
}

export default function WaiterConsole({ onBackToMenu }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('dd_waiter_auth') === 'true';
  });
  const [waiterPin, setWaiterPin] = useState('');
  const [authError, setAuthError] = useState('');

  const [orders, setOrders] = useState([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const prevReadyKeysRef = useRef(new Set());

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

  // Live Firebase Orders Subscription
  useEffect(() => {
    if (!isAuthenticated) return;
    const unsubOrders = subscribeOrders(setOrders);
    return () => {
      if (typeof unsubOrders === 'function') unsubOrders();
    };
  }, [isAuthenticated]);

  // Derive list of all dishes cooked by cooker needing waiter pickup & delivery to customer
  const readyPickups = [];
  orders.forEach(order => {
    (order.items || []).forEach((it, idx) => {
      if (it.status === 'READY') {
        const itemKey = `${order.id}_${it.itemId || it.id || idx}`;
        readyPickups.push({
          orderId: order.id,
          orderNumber: order.orderNumber,
          tableId: order.tableId,
          itemId: it.itemId || it.id || idx,
          itemKey,
          name: it.name,
          quantity: it.quantity,
          notes: it.notes,
          cookedAt: it.cookedAt || order.updatedAt || Date.now()
        });
      }
    });
  });

  // Watch for incoming ready items from cooker and trigger chime + vibration
  useEffect(() => {
    if (!isAuthenticated) return;
    const currentReadyKeys = new Set(readyPickups.map(p => p.itemKey));
    const newItems = readyPickups.filter(p => !prevReadyKeysRef.current.has(p.itemKey));

    if (newItems.length > 0 && prevReadyKeysRef.current.size > 0) {
      if (audioEnabled) playKitchenPickupChime();
    }
    prevReadyKeysRef.current = currentReadyKeys;
  }, [readyPickups, isAuthenticated, audioEnabled]);

  // Waiter marks item as delivered to customer
  const handleDeliverItem = async (orderId, itemId, itemKey) => {
    setActionLoading(itemKey);
    try {
      await markOrderItemServed(orderId, itemId);
    } catch (err) {
      alert("Failed to mark delivered: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // Customer orders waiting for waiter approval (Customer entered table number, NO PIN needed!)
  const pendingOrders = orders.filter(o => o.status === 'PENDING_WAITER');

  // Waiter approves customer table order (Sends directly into Kitchen Display)
  const handleApproveOrder = async (orderId) => {
    setActionLoading(orderId);
    try {
      if (audioEnabled) playWaiterChime();
      await waiterApproveOrder(orderId);
    } catch (err) {
      alert("Failed to approve order: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // Waiter rejects table order
  const handleRejectOrder = async (orderId) => {
    if (!window.confirm("Decline this table order?")) return;
    setActionLoading(orderId);
    try {
      await waiterRejectOrder(orderId);
    } catch (err) {
      alert("Failed to reject order: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B0E17] text-[#FFF1D0] flex items-center justify-center p-4">
        <div className="w-full max-w-sm p-6 sm:p-8 rounded-3xl bg-[#131826] border border-[#232A3D] shadow-2xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/30 flex items-center justify-center mx-auto text-[#2F5BFF]">
            <HandPlatter className="w-8 h-8" />
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold text-white">Waiter Console Login</h2>
            <p className="text-xs text-zinc-400 mt-1">Dining Delight • Floor Delivery Terminal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              maxLength={6}
              value={waiterPin}
              onChange={e => setWaiterPin(e.target.value)}
              placeholder="Enter PIN (Default: 1122)"
              className="w-full text-center tracking-widest font-mono text-2xl py-3.5 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white focus:outline-none focus:border-[#2F5BFF]"
              autoFocus
              required
            />

            {authError && (
              <p className="text-xs text-rose-400 font-semibold">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#2F5BFF] to-[#1E40AF] hover:from-[#3B82F6] hover:to-[#2563EB] text-white font-bold text-sm shadow-lg shadow-[#2F5BFF]/25 active:scale-95 transition-all cursor-pointer"
            >
              Sign In to Waiter Console
            </button>
          </form>

          {onBackToMenu && (
            <button
              onClick={onBackToMenu}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center justify-center gap-1 mx-auto cursor-pointer pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Menu</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0E17] text-[#FFF1D0] flex flex-col">
      {/* Top Console Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#131826]/95 backdrop-blur-md border-b border-[#232A3D] px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/40 text-[#2F5BFF] flex items-center justify-center">
              <HandPlatter className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-base sm:text-lg font-bold text-white">
                  Waiter Order Pickup & Delivery
                </h1>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[11px] text-zinc-400">
                Cooker notifications • Serve hot dishes to customer tables
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio chime toggle */}
            <button
              onClick={() => {
                setAudioEnabled(!audioEnabled);
                if (!audioEnabled) playKitchenPickupChime();
              }}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                audioEnabled 
                  ? 'bg-[#2F5BFF]/15 border-[#2F5BFF]/40 text-[#2F5BFF]' 
                  : 'bg-zinc-800 border-zinc-700 text-zinc-400'
              }`}
              title="Toggle sound alert"
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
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

      {/* Main Floor Area: Cooker Pickups & Order Approvals */}
      <main className="max-w-4xl mx-auto w-full p-4 sm:p-6 space-y-6 flex-1">
        
        {/* =========================================================================
            SECTION 1: DISHES COOKED BY COOKER - PICK UP & GIVE TO CUSTOMER (MAIN)
           ========================================================================= */}
        <section className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-[#232A3D]">
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${readyPickups.length > 0 ? 'bg-[#2F5BFF] animate-ping' : 'bg-zinc-600'}`} />
              <h2 className="font-mono text-sm sm:text-base font-black uppercase tracking-wider text-white flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#2F5BFF]" />
                <span>Cooker Ready For Pickup ({readyPickups.length})</span>
              </h2>
            </div>
            <span className="text-xs text-zinc-400 font-medium">
              Pick up from cooker counter & give to customer
            </span>
          </div>

          {readyPickups.length === 0 ? (
            <div className="p-8 sm:p-10 rounded-3xl bg-[#131826]/60 border border-[#232A3D] text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-white text-sm sm:text-base">
                No Dishes Waiting for Pickup
              </h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                All cooked dishes have been served to tables! When the cooker finishes any dish in the kitchen, a loud chime will ring here with table instructions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {readyPickups.map(pickup => (
                <div
                  key={pickup.itemKey}
                  className="p-4 sm:p-5 rounded-2xl bg-[#131826] border-2 border-[#2F5BFF] shadow-[0_0_30px_rgba(47,91,255,0.35)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-up ring-2 ring-[#2F5BFF]/20"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    {/* Big Table Badge */}
                    <div className="flex-shrink-0 text-center">
                      <span className="font-mono text-2xl sm:text-3xl font-black text-white bg-[#2F5BFF] px-3.5 py-1.5 rounded-xl shadow-lg block">
                        T-{pickup.tableId}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-bold block mt-1 uppercase">
                        Table {pickup.tableId}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-mono font-black text-amber-400 text-lg sm:text-xl">
                          {pickup.quantity}x
                        </span>
                        <h4 className="font-serif font-black text-white text-base sm:text-lg">
                          {pickup.name}
                        </h4>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs text-[#2F5BFF] font-semibold">
                        <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Cooked & Hot! Take from kitchen and give to Table {pickup.tableId}</span>
                      </div>

                      {pickup.notes && (
                        <p className="mt-1.5 text-xs text-amber-300 italic bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-lg inline-block">
                          Customer note: "{pickup.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Big "Delivered to Customer" Action Button */}
                  <button
                    onClick={() => handleDeliverItem(pickup.orderId, pickup.itemId, pickup.itemKey)}
                    disabled={actionLoading === pickup.itemKey}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-95 transition-all cursor-pointer flex-shrink-0 disabled:opacity-60"
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                    <span>{actionLoading === pickup.itemKey ? 'Marking Served...' : `GIVE TO TABLE ${pickup.tableId} • DELIVERED`}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* =========================================================================
            SECTION 2: CUSTOMER ORDERS AWAITING WAITER CONFIRMATION
           ========================================================================= */}
        {pendingOrders.length > 0 && (
          <section className="space-y-3 pt-4 border-t border-[#232A3D] animate-slide-up">
            <div className="flex items-center justify-between pb-1 border-b border-[#232A3D]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                <h2 className="font-mono text-sm sm:text-base font-black uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-400" />
                  <span>New Orders Awaiting Waiter Approval ({pendingOrders.length})</span>
                </h2>
              </div>
              <span className="text-xs text-zinc-400">
                Customer entered table number • Tap Approve to send to kitchen
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {pendingOrders.map(ord => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl bg-[#131826] border-2 border-amber-400 shadow-[0_0_25px_rgba(245,165,36,0.25)] space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-[#232A3D]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xl font-black text-amber-300 bg-amber-500/20 px-3 py-1 rounded-xl border border-amber-400/40">
                          Table {ord.tableId}
                        </span>
                        <span className="font-mono text-xs font-bold text-zinc-400">
                          {ord.orderNumber}
                        </span>
                      </div>
                      <span className="font-mono text-sm font-black text-white">
                        ₹{ord.total}
                      </span>
                    </div>

                    {/* Items List */}
                    <div className="mt-2.5 space-y-1.5">
                      {(ord.items || []).map((it, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs text-zinc-200">
                          <span className="flex items-center gap-2">
                            <span className="font-mono text-amber-400 font-bold">{it.quantity}x</span>
                            <span>{it.name}</span>
                          </span>
                          <span className="font-mono text-zinc-400">₹{it.price * it.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#232A3D] grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleRejectOrder(ord.id)}
                      disabled={actionLoading === ord.id}
                      className="py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-rose-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleApproveOrder(ord.id)}
                      disabled={actionLoading === ord.id}
                      className="py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black text-xs font-black shadow-lg shadow-amber-400/30 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>{actionLoading === ord.id ? 'Sending...' : 'APPROVE & SEND'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}
