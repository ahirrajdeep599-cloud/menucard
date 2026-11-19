import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  Printer, 
  Search, 
  Filter, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  Calendar,
  FileText,
  Building2,
  ChevronRight,
  TrendingUp,
  Download
} from 'lucide-react';
import { 
  getOrders, 
  subscribeOrders, 
  getTables, 
  subscribeTables,
  markBillPaid,
  buildTableInvoice
} from '../utils/tableOrderingService';
import defaultMenuData from '../data/defaultMenu.json';
import InvoiceModal from '../components/InvoiceModal';

export default function InvoiceManager() {
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PAID' | 'PENDING'
  const [timeFilter, setTimeFilter] = useState('TODAY'); // 'TODAY' | 'ALL'
  
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    const unsubOrders = subscribeOrders(setOrders);
    const unsubTables = subscribeTables(setTables);

    return () => {
      if (typeof unsubOrders === 'function') unsubOrders();
      if (typeof unsubTables === 'function') unsubTables();
    };
  }, []);

  // Today start timestamp (00:00:00)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayStartMs = todayStart.getTime();

  // Filter orders by time
  const timeFilteredOrders = orders.filter(o => {
    if (timeFilter === 'TODAY') {
      const orderTime = o.createdAt || o.paidAt || 0;
      return orderTime >= todayStartMs;
    }
    return true;
  });

  // Group orders by table or invoice for consolidated bills
  // (Or list each distinct invoice / order)
  const invoicesList = timeFilteredOrders.map(order => {
    const isPaid = order.paymentStatus === 'paid';
    const invoiceNumber = order.invoiceNumber || `DD-INV-${order.orderNumber ? order.orderNumber.replace(/[^0-9]/g, '') : order.id.slice(-4)}`;
    return {
      order,
      orderId: order.id,
      orderNumber: order.orderNumber,
      invoiceNumber,
      tableId: order.tableId,
      items: order.items || [],
      subtotal: order.subtotal || Math.round(order.total / 1.05),
      gst: order.gst || (order.total - Math.round(order.total / 1.05)),
      total: order.total,
      paymentStatus: isPaid ? 'PAID' : 'PENDING',
      paymentMethod: order.paymentMethod || 'Cash',
      createdAt: order.createdAt || Date.now(),
      paidAt: order.paidAt
    };
  });

  // Filter by search & status
  const filteredInvoices = invoicesList.filter(inv => {
    const matchesStatus = statusFilter === 'ALL' || inv.paymentStatus === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    if (!query) return matchesStatus;

    const matchesTable = `table ${inv.tableId}`.toLowerCase().includes(query) || String(inv.tableId).includes(query);
    const matchesInvNo = inv.invoiceNumber.toLowerCase().includes(query);
    const matchesOrderNo = (inv.orderNumber || '').toLowerCase().includes(query);
    const matchesItem = inv.items.some(it => it.name.toLowerCase().includes(query));

    return matchesStatus && (matchesTable || matchesInvNo || matchesOrderNo || matchesItem);
  });

  // Summary Metrics
  const totalCollectedRevenue = timeFilteredOrders
    .filter(o => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const totalPendingRevenue = timeFilteredOrders
    .filter(o => o.paymentStatus !== 'paid')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const totalInvoicesCount = timeFilteredOrders.length;
  const totalPaidCount = timeFilteredOrders.filter(o => o.paymentStatus === 'paid').length;

  const handleOpenInvoice = (invItem) => {
    const builtInvoice = buildTableInvoice({
      tableId: invItem.tableId,
      tableOrders: [invItem.order],
      restaurantSettings: defaultMenuData?.settings || {},
      paymentMethod: invItem.paymentMethod,
      customInvoiceNo: invItem.invoiceNumber
    });
    // Set exact status
    builtInvoice.paymentStatus = invItem.paymentStatus;
    builtInvoice.paymentMethod = invItem.paymentMethod;
    setSelectedInvoice(builtInvoice);
    setShowInvoiceModal(true);
  };

  const handleSettleAndPrint = async (invItem, paymentMethod = 'Cash') => {
    setActionLoading(invItem.orderId);
    try {
      await markBillPaid(invItem.tableId, { paymentMethod, invoiceNumber: invItem.invoiceNumber });
      
      const builtInvoice = buildTableInvoice({
        tableId: invItem.tableId,
        tableOrders: [{ ...invItem.order, paymentStatus: 'paid', paymentMethod }],
        restaurantSettings: defaultMenuData?.settings || {},
        paymentMethod,
        customInvoiceNo: invItem.invoiceNumber
      });
      builtInvoice.paymentStatus = 'PAID';
      builtInvoice.paymentMethod = paymentMethod;
      setSelectedInvoice(builtInvoice);
      setShowInvoiceModal(true);
    } catch (err) {
      alert("Error settling bill: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Controls */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#131826] via-[#101420] to-[#131826] border border-[#232A3D] flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-mono text-sm sm:text-base font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <span>Auto-Generated Invoices & POS Billing</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live POS
              </span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Auto-calculates itemized subtotals, 5% GST, and prints thermal 80mm receipts or A4 invoices
            </p>
          </div>
        </div>

        {/* Quick Time Switcher */}
        <div className="flex items-center gap-2">
          <div className="bg-[#0e121e] p-1 rounded-xl border border-[#232A3D] flex items-center text-xs">
            <button
              onClick={() => setTimeFilter('TODAY')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                timeFilter === 'TODAY'
                  ? 'bg-amber-500 text-black shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Today's Bills
            </button>
            <button
              onClick={() => setTimeFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                timeFilter === 'ALL'
                  ? 'bg-amber-500 text-black shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              All Time History
            </button>
          </div>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">
            Collected Revenue
          </span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base text-emerald-400 font-bold">₹</span>
            <span className="font-mono text-2xl sm:text-3xl font-black text-white">
              {totalCollectedRevenue}
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 mt-1 block">
            {totalPaidCount} paid bills
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">
            Pending at Counter
          </span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base text-amber-400 font-bold">₹</span>
            <span className="font-mono text-2xl sm:text-3xl font-black text-amber-300">
              {totalPendingRevenue}
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 mt-1 block">
            {totalInvoicesCount - totalPaidCount} active tables
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">
            Total Invoices Cut
          </span>
          <div className="mt-1 font-mono text-2xl sm:text-3xl font-black text-white">
            {totalInvoicesCount}
          </div>
          <span className="text-[10px] text-zinc-500 mt-1 block">
            {timeFilter === 'TODAY' ? 'Generated today' : 'All recorded'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D]">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block">
            Average Ticket Size
          </span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base text-[#2F5BFF] font-bold">₹</span>
            <span className="font-mono text-2xl sm:text-3xl font-black text-white">
              {totalInvoicesCount > 0
                ? Math.round((totalCollectedRevenue + totalPendingRevenue) / totalInvoicesCount)
                : 0}
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 mt-1 block">
            Per customer session
          </span>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#131826] rounded-2xl border border-[#232A3D]">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Table No, Invoice No, Order # or Dish..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0e121e] border border-[#232A3D] text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {['ALL', 'PAID', 'PENDING'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#2F5BFF] text-white shadow'
                  : 'bg-[#1a2133] text-zinc-400 hover:text-white'
              }`}
            >
              {st === 'ALL' ? 'All Invoices' : st === 'PAID' ? '✓ Paid' : '⏳ Pending'}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Invoices List / Table */}
      <div className="bg-[#131826] rounded-2xl border border-[#232A3D] overflow-hidden shadow-xl">
        {filteredInvoices.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Receipt className="w-12 h-12 text-zinc-600 mx-auto" />
            <h4 className="text-zinc-300 font-bold text-sm">No Invoices Found</h4>
            <p className="text-zinc-500 text-xs max-w-sm mx-auto">
              {searchQuery
                ? `No invoices matched "${searchQuery}". Try searching for another table or invoice number.`
                : 'When customers place orders at tables, invoices are auto-generated here for instant printing.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#1e2538]">
            {filteredInvoices.map((inv) => {
              const formattedDate = new Date(inv.createdAt).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              });

              return (
                <div
                  key={inv.orderId}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#181f33]/60 transition-colors"
                >
                  {/* Left: Invoice & Table Details */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-white">
                        {inv.invoiceNumber}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#2F5BFF]/20 text-[#2F5BFF] border border-[#2F5BFF]/30 font-mono text-xs font-bold">
                        Table {inv.tableId}
                      </span>
                      {inv.orderNumber && (
                        <span className="text-[11px] text-zinc-400 font-mono">
                          ({inv.orderNumber})
                        </span>
                      )}
                      {inv.paymentStatus === 'PAID' ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase">
                          ✓ PAID • {inv.paymentMethod}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase animate-pulse">
                          ⏳ PENDING COUNTER
                        </span>
                      )}
                    </div>

                    {/* Dishes snippet */}
                    <p className="text-xs text-zinc-300 line-clamp-1">
                      {inv.items.map(it => `${it.quantity}x ${it.name}`).join(', ') || 'No dishes'}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                      <span>Time: {formattedDate}</span>
                      <span>•</span>
                      <span>Subtotal: ₹{inv.subtotal}</span>
                      <span>•</span>
                      <span>GST (5%): ₹{inv.gst}</span>
                    </div>
                  </div>

                  {/* Right: Total Amount & Action Buttons */}
                  <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-[#232A3D]">
                    <div className="text-right">
                      <span className="text-[10px] uppercase text-zinc-400 font-bold block">
                        Grand Total
                      </span>
                      <span className="font-mono text-lg sm:text-xl font-black text-white">
                        ₹{inv.total}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {inv.paymentStatus !== 'PAID' && (
                        <button
                          onClick={() => handleSettleAndPrint(inv, 'Cash')}
                          disabled={actionLoading === inv.orderId}
                          className="py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Mark Paid</span>
                        </button>
                      )}

                      {/* View & Print Invoice Button */}
                      <button
                        onClick={() => handleOpenInvoice(inv)}
                        className="py-2 px-3.5 rounded-xl bg-[#2F5BFF] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Invoice</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Invoice Modal for Viewing, Customizing and Printing */}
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
            await markBillPaid(selectedInvoice.tableNumber, { paymentMethod: method });
            setSelectedInvoice(prev => ({
              ...prev,
              paymentStatus: 'PAID',
              paymentMethod: method
            }));
          } catch (err) {
            alert("Error: " + err.message);
          }
        }}
      />

    </div>
  );
}
