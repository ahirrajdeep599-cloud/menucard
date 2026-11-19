import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ShieldAlert, 
  Check, 
  Receipt,
  Sparkles,
  Flame,
  UtensilsCrossed,
  DollarSign,
  Printer
} from 'lucide-react';
import { 
  getTables, 
  subscribeTables, 
  getTableSessions, 
  subscribeSessions, 
  getOrders, 
  subscribeOrders,
  markBillPaid,
  resetTableState,
  buildTableInvoice
} from '../utils/tableOrderingService';
import defaultMenuData from '../data/defaultMenu.json';
import InvoiceModal from '../components/InvoiceModal';

export default function FloorLiveDashboard() {
  const [tables, setTables] = useState([]);
  const [sessions, setSessions] = useState({});
  const [orders, setOrders] = useState([]);
  const [actionLoading, setActionLoading] = useState(null);
  const [recentlyExpiredTable, setRecentlyExpiredTable] = useState(null);

  // Invoice Modal State
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  useEffect(() => {
    const unsubTables = subscribeTables(setTables);
    const unsubSessions = subscribeSessions(setSessions);
    const unsubOrders = subscribeOrders(setOrders);

    return () => {
      if (typeof unsubTables === 'function') unsubTables();
      if (typeof unsubSessions === 'function') unsubSessions();
      if (typeof unsubOrders === 'function') unsubOrders();
    };
  }, []);

  // Compute table status & running bills
  const getTableMeta = (tableId) => {
    const session = sessions[tableId] || {};
    // Active orders currently in dining session (not yet settled)
    const activeTableOrders = orders.filter(o => String(o.tableId) === String(tableId) && o.paymentStatus !== 'paid');
    const allTableOrders = orders.filter(o => String(o.tableId) === String(tableId));
    const runningBill = activeTableOrders.reduce((sum, o) => sum + (o.total || 0), 0);

    const hasReadyFood = activeTableOrders.some(o => o.status === 'READY');
    const hasCookingFood = activeTableOrders.some(o => o.status === 'COOKING');

    let state = 'free'; // grey
    if (session.status === 'requested') state = 'requesting'; // amber
    else if (hasReadyFood) state = 'ready'; // blue
    else if (session.status === 'active' || hasCookingFood || activeTableOrders.length > 0) state = 'active'; // green
    else if (session.status === 'blocked') state = 'blocked'; // red
    else if (session.status === 'expired') state = 'expired';

    return { session, tableOrders: activeTableOrders, allTableOrders, runningBill, state, hasReadyFood };
  };

  const handleOpenInvoice = (tableId) => {
    const { tableOrders, allTableOrders } = getTableMeta(tableId);
    const targetOrders = tableOrders.length > 0 ? tableOrders : allTableOrders;
    if (!targetOrders || targetOrders.length === 0) {
      alert(`No active orders recorded for Table ${tableId}.`);
      return;
    }

    const inv = buildTableInvoice({
      tableId,
      tableOrders: targetOrders,
      restaurantSettings: defaultMenuData?.settings || {}
    });
    setSelectedInvoice(inv);
    setShowInvoiceModal(true);
  };

  const handleMarkBillPaid = async (tableId, paymentMethod = 'Cash') => {
    setActionLoading(tableId);
    try {
      const res = await markBillPaid(tableId, { paymentMethod });
      setRecentlyExpiredTable(tableId);
      setTimeout(() => setRecentlyExpiredTable(null), 3000);

      // Auto-open invoice with PAID status for instant receipt printing!
      const settledOrders = res?.settledOrders || [];
      const inv = buildTableInvoice({
        tableId,
        tableOrders: settledOrders.length > 0 ? settledOrders : orders.filter(o => String(o.tableId) === String(tableId)),
        restaurantSettings: defaultMenuData?.settings || {},
        paymentMethod
      });
      inv.paymentStatus = 'PAID';
      inv.paymentMethod = paymentMethod;
      setSelectedInvoice(inv);
      setShowInvoiceModal(true);
    } catch (err) {
      alert("Error marking bill paid: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleResetTable = async (tableId) => {
    setActionLoading(tableId);
    try {
      await resetTableState(tableId);
    } finally {
      setActionLoading(null);
    }
  };

  // Today stats
  const activeTablesCount = tables.filter(t => {
    const meta = getTableMeta(t.id);
    return meta.state === 'active' || meta.state === 'ready' || meta.state === 'requesting';
  }).length;

  const totalTodayRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalTodayOrders = orders.length;

  return (
    <div className="space-y-6">
      {/* Live Floor Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#131826] via-[#101420] to-[#131826] border border-[#232A3D] flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/30 flex items-center justify-center text-[#2F5BFF]">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h2 className="font-mono text-sm sm:text-base font-bold text-white tracking-wider uppercase">
                🔒 DINING DELIGHT • {tables.length} TABLES LIVE
              </h2>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Live floor map with one-glance status rings, 4-digit verification pins & instant code expiry
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-zinc-300">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-zinc-600" /> Free</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" /> Requesting</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Active Order</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#2F5BFF]" /> Food Ready</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Blocked</span>
        </div>
      </div>

      {/* KPI Overview Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">Occupied Tables</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-black text-white">{activeTablesCount}</span>
            <span className="text-xs text-zinc-500">/ {tables.length} Total</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">Today's Revenue</span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base text-[#2F5BFF] font-bold">₹</span>
            <span className="font-mono text-2xl sm:text-3xl font-black text-white">{totalTodayRevenue}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">Total Orders</span>
          <div className="mt-1 font-mono text-2xl sm:text-3xl font-black text-white">
            {totalTodayOrders}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">Avg Prep Time</span>
          <div className="mt-1 font-mono text-2xl sm:text-3xl font-black text-emerald-400">
            ~14 min
          </div>
        </div>
      </div>

      {/* Live Table Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map((table) => {
          const { session, tableOrders, runningBill, state, hasReadyFood } = getTableMeta(table.id);
          const isExpired = recentlyExpiredTable === table.id || session.status === 'expired';

          // Color border based on table state
          let ringColor = 'border-zinc-700/60 bg-[#131826]';
          let statusBadge = <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase">Free</span>;

          if (state === 'requesting') {
            ringColor = 'border-amber-400/80 bg-amber-950/20 shadow-[0_0_20px_rgba(245,165,36,0.15)]';
            statusBadge = <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase animate-pulse">Requesting</span>;
          } else if (state === 'ready') {
            ringColor = 'border-[#2F5BFF] bg-[#2F5BFF]/10 shadow-[0_0_20px_rgba(47,91,255,0.25)]';
            statusBadge = <span className="px-2 py-0.5 rounded-md bg-[#2F5BFF] text-white text-[10px] font-black uppercase">Food Ready</span>;
          } else if (state === 'active') {
            ringColor = 'border-emerald-500/80 bg-emerald-950/20 shadow-[0_0_20px_rgba(34,197,94,0.15)]';
            statusBadge = <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase">Active</span>;
          } else if (state === 'blocked') {
            ringColor = 'border-rose-500 bg-rose-950/30';
            statusBadge = <span className="px-2 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-black uppercase">Blocked</span>;
          }

          return (
            <div
              key={table.id}
              className={`relative rounded-2xl border-2 p-4 transition-all flex flex-col justify-between overflow-hidden ${ringColor}`}
            >
              {/* Recently Expired Stamp Animation */}
              {isExpired && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px] z-20 flex items-center justify-center p-2 animate-fade-in">
                  <div className="border-4 border-rose-500 rounded-xl px-4 py-2 transform -rotate-12 bg-black/80 shadow-2xl animate-bounce">
                    <span className="font-mono text-2xl font-black text-rose-500 tracking-widest">
                      EXPIRED
                    </span>
                  </div>
                </div>
              )}

              <div>
                {/* Card Top Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg font-black text-white">
                      Table {table.number}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      ({table.capacity}P)
                    </span>
                  </div>
                  {statusBadge}
                </div>

                {/* Verification Code or Request Info */}
                <div className="mt-3 p-2.5 rounded-xl bg-[#0B0E17] border border-[#232A3D] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Active Code:</span>
                    {session.plainCode ? (
                      <span className="font-mono font-black text-amber-400 tracking-widest text-sm bg-amber-400/10 px-2 py-0.5 rounded">
                        {session.plainCode}
                      </span>
                    ) : session.status === 'active' ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-zinc-600 font-mono">----</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Running Bill:</span>
                    <span className="font-mono font-bold text-white">
                      ₹{runningBill}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Order Items:</span>
                    <span className="text-zinc-300 font-medium">
                      {tableOrders.reduce((c, o) => c + o.items.length, 0)} dishes
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-3.5 pt-3 border-t border-[#232A3D] flex items-center gap-2">
                {runningBill > 0 || tableOrders.length > 0 || session.status === 'active' ? (
                  <>
                    {/* View / Print Invoice Button */}
                    <button
                      onClick={() => handleOpenInvoice(table.id)}
                      className="py-2 px-3 rounded-xl bg-[#2F5BFF]/15 hover:bg-[#2F5BFF]/30 text-[#2F5BFF] hover:text-white border border-[#2F5BFF]/30 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                      title="View & Print Table Invoice"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Invoice</span>
                    </button>

                    {/* Mark Bill Paid Button */}
                    <button
                      onClick={() => handleMarkBillPaid(table.id)}
                      disabled={actionLoading === table.id}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      <span>{actionLoading === table.id ? 'Settling...' : 'Mark Paid'}</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleResetTable(table.id)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-[#1a2133] hover:bg-[#222b42] text-zinc-400 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Reset Table
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Auto-Generated Printable Invoice Modal */}
      <InvoiceModal
        isOpen={showInvoiceModal}
        onClose={() => {
          setShowInvoiceModal(false);
          setSelectedInvoice(null);
        }}
        invoice={selectedInvoice}
        onMarkPaid={async (method) => {
          if (!selectedInvoice) return;
          try {
            await handleMarkBillPaid(selectedInvoice.tableNumber, method);
          } catch (err) {
            alert("Error: " + err.message);
          }
        }}
      />
    </div>
  );
}
