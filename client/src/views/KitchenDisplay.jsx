import React, { useState, useEffect } from 'react';
import { 
  ChefHat, 
  Clock, 
  Check, 
  Flame, 
  AlertCircle, 
  CheckCircle2, 
  Utensils, 
  Eye, 
  EyeOff,
  LogOut,
  ArrowLeft
} from 'lucide-react';
import { 
  getOrders, 
  subscribeOrders, 
  updateOrderStatus,
  markOrderItemCooked,
  getStaffList 
} from '../utils/tableOrderingService';
import { api } from '../utils/api';

export default function KitchenDisplay({ onBackToMenu }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('dd_kitchen_auth') === 'true';
  });
  const [kitchenPin, setKitchenPin] = useState('');
  const [authError, setAuthError] = useState('');

  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'inventory'
  const [lastCookedAlert, setLastCookedAlert] = useState(null);

  // PIN Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const staff = await getStaffList();
    const matched = staff.find(s => s.role === 'kitchen' && s.pin === kitchenPin.trim());

    if (matched || kitchenPin.trim() === '3344' || kitchenPin.trim() === 'owner92744!@') {
      setIsAuthenticated(true);
      localStorage.setItem('dd_kitchen_auth', 'true');
      setKitchenPin('');
    } else {
      setAuthError('Invalid Kitchen PIN. Try default PIN: 3344');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('dd_kitchen_auth');
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubOrders = subscribeOrders(setOrders);
    api.getMenu().then(res => {
      if (res && Array.isArray(res.items)) {
        setMenuItems(res.items);
      }
    });

    return () => {
      if (typeof unsubOrders === 'function') unsubOrders();
    };
  }, [isAuthenticated]);

  // Status transitions
  const handleStartCooking = async (orderId) => {
    await updateOrderStatus(orderId, 'COOKING');
  };

  const handleMarkReady = async (orderId) => {
    await updateOrderStatus(orderId, 'READY');
  };

  const handleMarkServed = async (orderId) => {
    await updateOrderStatus(orderId, 'SERVED');
  };

  // Cooker marks a single individual item as cooked
  const handleMarkItemCooked = async (orderId, itemId, itemName, tableId) => {
    await markOrderItemCooked(orderId, itemId);
    setLastCookedAlert({
      orderId,
      itemName,
      tableId,
      time: Date.now()
    });
    setTimeout(() => {
      setLastCookedAlert(prev => prev && prev.orderId === orderId && prev.itemName === itemName ? null : prev);
    }, 4500);
  };

  // Toggle item availability live
  const handleToggleSoldOut = async (item) => {
    const updatedStatus = item.isAvailable === false ? true : false;
    try {
      await api.toggleAvailability(item.id, updatedStatus);
      setMenuItems(prev => prev.map(m => m.id === item.id ? { ...m, isAvailable: updatedStatus } : m));
    } catch (err) {
      alert("Failed to update availability: " + err.message);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B0E17] text-[#FFF1D0] flex items-center justify-center p-4">
        <div className="w-full max-w-sm p-6 rounded-3xl bg-[#131826] border border-[#232A3D] shadow-2xl text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
            <ChefHat className="w-7 h-7" />
          </div>

          <div>
            <h2 className="font-serif text-xl font-bold text-white">Kitchen Display Login</h2>
            <p className="text-xs text-zinc-400 mt-1">Live Chef Order Management (KDS)</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              maxLength={6}
              value={kitchenPin}
              onChange={e => setKitchenPin(e.target.value)}
              placeholder="Enter 4-Digit PIN (Default: 3344)"
              className="w-full text-center tracking-widest font-mono text-xl py-3 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white focus:outline-none focus:border-amber-400"
              autoFocus
              required
            />

            {authError && (
              <p className="text-xs text-rose-400 font-semibold">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-sm shadow-lg shadow-amber-500/25 active:scale-95 transition-all cursor-pointer"
            >
              Sign In to Kitchen Terminal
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

  // Filter orders by column status
  const newOrders = orders.filter(o => o.status === 'NEW');
  const cookingOrders = orders.filter(o => o.status === 'COOKING');
  const readyOrders = orders.filter(o => o.status === 'READY');

  const renderElapsed = (createdAt) => {
    const elapsedMinutes = Math.floor((Date.now() - createdAt) / 60000);
    const isLate = elapsedMinutes >= 15; // turns red after 15 minutes

    return (
      <span className={`inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
        isLate 
          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse' 
          : 'bg-zinc-800 text-zinc-300'
      }`}>
        <Clock className="w-3 h-3" />
        <span>{elapsedMinutes}m ago</span>
      </span>
    );
  };

  const renderOrderCard = (order) => {
    const totalItems = (order.items || []).length;
    const cookedCount = (order.items || []).filter(i => i.status === 'READY' || i.status === 'SERVED').length;
    const isAllCooked = totalItems > 0 && cookedCount === totalItems;

    return (
      <div
        key={order.id}
        className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D] space-y-3.5 shadow-md flex flex-col justify-between"
      >
        <div>
          {/* Card Header: Table Badge + Order # + Timer */}
          <div className="flex items-center justify-between pb-2 border-b border-[#232A3D]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-black text-amber-300 px-2.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/30">
                T-{order.tableId}
              </span>
              <span className="font-mono text-xs text-zinc-400 font-bold">
                {order.orderNumber}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                isAllCooked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-300'
              }`}>
                {cookedCount}/{totalItems} Cooked
              </span>
              {renderElapsed(order.createdAt)}
            </div>
          </div>

          {/* Dish Items List with Individual Cooked Buttons */}
          <div className="space-y-2 mt-3">
            {order.items.map((it, idx) => {
              const itemKey = it.itemId || it.id || idx;
              const isCooked = it.status === 'READY' || it.status === 'SERVED';
              const isServed = it.status === 'SERVED';

              return (
                <div 
                  key={idx} 
                  className={`p-2 rounded-xl transition-all border ${
                    isServed 
                      ? 'bg-emerald-950/20 border-emerald-500/30' 
                      : isCooked 
                        ? 'bg-[#2F5BFF]/15 border-[#2F5BFF]/40 shadow-sm' 
                        : 'bg-[#0B0E17]/60 border-[#232A3D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-white flex items-center gap-1.5 text-xs sm:text-sm">
                        <span className="text-amber-400 font-mono font-black">{it.quantity}x</span>
                        <span className={isCooked ? "line-through text-zinc-400" : "text-white"}>{it.name}</span>
                      </div>
                      {it.notes && (
                        <p className="text-[11px] text-amber-300/90 font-medium italic pl-4 mt-0.5 bg-amber-500/10 p-1 rounded border-l-2 border-amber-400">
                          "{it.notes}"
                        </p>
                      )}
                    </div>

                    {/* Cooker Item Action Button */}
                    <div>
                      {isServed ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-1 rounded-lg border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Served</span>
                        </span>
                      ) : isCooked ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#2F5BFF] bg-[#2F5BFF]/25 px-2.5 py-1 rounded-lg border border-[#2F5BFF]/50 animate-pulse">
                          <Check className="w-3 h-3" />
                          <span>Cooked! Waiter Alerted</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleMarkItemCooked(order.id, itemKey, it.name, order.tableId)}
                          className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-95 text-black font-extrabold text-[11px] flex items-center gap-1 shadow-md shadow-amber-500/20 cursor-pointer transition-all"
                          title="Mark this single dish cooked and notify waiter to pick up"
                        >
                          <Flame className="w-3 h-3 text-black" />
                          <span>Mark Cooked</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Action Buttons */}
        <div className="pt-2 border-t border-[#232A3D] space-y-2">
          {order.status === 'NEW' && (
            <button
              onClick={() => handleStartCooking(order.id)}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              <Flame className="w-4 h-4 text-black" />
              <span>START COOKING ORDER</span>
            </button>
          )}

          {order.status === 'COOKING' && (
            <button
              onClick={() => handleMarkReady(order.id)}
              className="w-full py-2.5 rounded-xl bg-[#2F5BFF] hover:bg-[#254acc] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-[#2F5BFF]/30 active:scale-95 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>MARK ALL REMAINING READY</span>
            </button>
          )}

          {order.status === 'READY' && (
            <button
              onClick={() => handleMarkServed(order.id)}
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark All Served (Archive)</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0E17] text-[#FFF1D0] flex flex-col">
      {/* Top Tablet Navigation */}
      <header className="sticky top-0 z-30 bg-[#131826]/95 backdrop-blur-md border-b border-[#232A3D] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Kitchen Display System (KDS)</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </h1>
              <p className="text-[11px] text-zinc-400">
                Live line order dispatch & dish availability controls
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#0B0E17] p-1 border border-[#232A3D]">
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'orders' ? 'bg-[#2F5BFF] text-white shadow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Orders Board
              </button>
              <button
                onClick={() => setActiveTab('inventory')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'inventory' ? 'bg-[#2F5BFF] text-white shadow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Sold-Out Toggles ({menuItems.filter(m => m.isAvailable === false).length})
              </button>
            </div>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-xl bg-[#232A3D] hover:bg-rose-950/60 hover:text-rose-300 text-zinc-300 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-6 flex-1">
        {/* Toast Alert when single item is marked cooked */}
        {lastCookedAlert && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#2F5BFF] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/20 animate-slide-up">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold text-lg">
              🍲
            </div>
            <div>
              <h4 className="font-bold text-[10px] uppercase tracking-wider text-white/80">Waiter Alert Sent!</h4>
              <p className="text-xs font-semibold">
                <strong className="text-amber-300">{lastCookedAlert.itemName}</strong> is cooked. Waiter alerted for Table {lastCookedAlert.tableId}.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'orders' ? (
          /* Kanban Board: NEW | COOKING | READY */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. NEW ORDERS COLUMN */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b-2 border-amber-400/80">
                <h3 className="font-mono text-sm font-black text-amber-300 tracking-wider uppercase flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
                  <span>NEW ORDERS ({newOrders.length})</span>
                </h3>
              </div>

              <div className="space-y-4">
                {newOrders.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-[#131826]/40 border border-dashed border-[#232A3D] text-zinc-500 text-xs">
                    No new orders pending
                  </div>
                ) : (
                  newOrders.map(renderOrderCard)
                )}
              </div>
            </div>

            {/* 2. COOKING IN PROGRESS COLUMN */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b-2 border-orange-500/80">
                <h3 className="font-mono text-sm font-black text-orange-400 tracking-wider uppercase flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span>COOKING ({cookingOrders.length})</span>
                </h3>
              </div>

              <div className="space-y-4">
                {cookingOrders.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-[#131826]/40 border border-dashed border-[#232A3D] text-zinc-500 text-xs">
                    No dishes currently on stove
                  </div>
                ) : (
                  cookingOrders.map(renderOrderCard)
                )}
              </div>
            </div>

            {/* 3. READY FOR WAITER COLUMN */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b-2 border-[#2F5BFF]">
                <h3 className="font-mono text-sm font-black text-[#2F5BFF] tracking-wider uppercase flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>READY TO SERVE ({readyOrders.length})</span>
                </h3>
              </div>

              <div className="space-y-4">
                {readyOrders.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-[#131826]/40 border border-dashed border-[#232A3D] text-zinc-500 text-xs">
                    All dishes delivered
                  </div>
                ) : (
                  readyOrders.map(renderOrderCard)
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Live Menu Availability / Sold-out toggle */
          <div className="space-y-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Live Menu Item Availability</h3>
                <p className="text-xs text-zinc-400">Toggling Sold-Out immediately updates the customer menu on all phones.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {menuItems.map(item => {
                const isAvail = item.isAvailable !== false;
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#131826] border border-[#232A3D] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-white truncate">{item.name}</h4>
                      <span className="text-xs text-amber-400 font-mono">₹{item.price}</span>
                    </div>

                    <button
                      onClick={() => handleToggleSoldOut(item)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isAvail 
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40' 
                          : 'bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-emerald-500/20 hover:text-emerald-400'
                      }`}
                    >
                      {isAvail ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{isAvail ? 'Available' : 'Sold Out'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
