import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash2, 
  Utensils, 
  CheckCircle,
  Receipt,
  FileText,
  Clock,
  Sparkles,
  MapPin,
  ShieldCheck
} from 'lucide-react';
import { createTableOrder } from '../utils/tableOrderingService';

export default function TableCartDrawer({
  isOpen,
  onClose,
  tableNumber,
  cartItems, // [{ item, quantity, notes }]
  onUpdateQuantity,
  onUpdateNotes,
  onClearCart,
  onOrderPlaced,
  menuItems = []
}) {
  const [selectedTable, setSelectedTable] = useState(tableNumber ? String(tableNumber) : '1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (tableNumber) {
      setSelectedTable(String(tableNumber));
    }
  }, [tableNumber]);

  if (!isOpen) return null;

  // Calculate pricing client-side for display (server recalculates authoritatively on submission)
  const subtotal = cartItems.reduce((sum, { item, quantity }) => sum + (item.price * quantity), 0);
  const gst = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + gst;
  const totalItemCount = cartItems.reduce((sum, { quantity }) => sum + quantity, 0);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;
    const finalTable = String(selectedTable || "").trim();
    if (!finalTable) {
      setError("Please enter your Table Number before placing order.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const orderPayload = cartItems.map(({ item, quantity, notes }) => ({
        id: item.id,
        quantity,
        notes: notes || ""
      }));

      const newOrder = await createTableOrder({
        tableId: finalTable,
        items: orderPayload,
        paymentMethod: "counter",
        menuItems
      });

      onClearCart();
      onOrderPlaced(newOrder);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to submit order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] bg-[#131826] border border-[#2F5BFF]/35 rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#2F5BFF] via-[#60A5FA] to-[#2F5BFF]" />

        <div className="px-5 py-4 border-b border-[#232A3D] flex items-center justify-between bg-[#0B0E17]/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/40 text-[#2F5BFF] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-base sm:text-lg font-bold text-white">
                  Table {selectedTable || '...'} Cart
                </h3>
                <span className="font-mono text-[10px] bg-[#2F5BFF]/20 text-[#2F5BFF] px-2 py-0.5 rounded-full border border-[#2F5BFF]/40 font-bold">
                  DIRECT ORDER
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} selected • No PIN needed
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-[#131826] text-zinc-400 hover:text-white border border-[#232A3D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Enter Table Number Card */}
        <div className="px-5 pt-3 pb-1 bg-[#0E121E] border-b border-[#232A3D]/70 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-white flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#2F5BFF]" />
              <span>Select / Enter Your Table Number:</span>
            </label>
            <span className="text-[11px] font-mono text-[#2F5BFF] font-bold">
              Table {selectedTable || '?'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="50"
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              placeholder="e.g. 5"
              className="w-20 px-3 py-1.5 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white text-center font-mono font-bold text-sm focus:outline-none focus:border-[#2F5BFF]"
            />
            {/* Quick Table Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none flex-1">
              {['1', '2', '3', '4', '5', '6', '7', '8'].map((tNum) => (
                <button
                  key={tNum}
                  type="button"
                  onClick={() => setSelectedTable(tNum)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex-shrink-0 ${
                    selectedTable === tNum
                      ? 'bg-[#2F5BFF] text-white shadow-md'
                      : 'bg-[#131826] text-zinc-400 hover:text-white border border-[#232A3D]'
                  }`}
                >
                  T-{tNum}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cart Dishes List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="py-12 text-center text-zinc-500">
              <Utensils className="w-12 h-12 mx-auto mb-2 opacity-40 text-[#2F5BFF]" />
              <p className="text-sm font-semibold text-white">Your cart is empty</p>
              <p className="text-xs mt-0.5">Explore the menu and tap (+) to add dishes.</p>
            </div>
          ) : (
            cartItems.map(({ item, quantity, notes = '' }) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-[#0B0E17] border border-[#232A3D] space-y-2.5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-1.5">
                      <span className="veg-indicator mt-1 flex-shrink-0 scale-75" />
                      <h4 className="font-bold text-xs sm:text-sm text-white leading-snug">
                        {item.name}
                      </h4>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span className="text-zinc-400 font-mono">₹{item.price} each</span>
                      <span className="text-zinc-600">•</span>
                      <span className="font-mono font-bold text-[#2F5BFF]">
                        ₹{item.price * quantity}
                      </span>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="inline-flex items-center rounded-xl bg-[#131826] border border-[#232A3D] overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                      className="px-2.5 py-1 text-zinc-300 hover:text-white hover:bg-[#232A3D] transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-xs font-mono font-bold text-white min-w-[1.5rem] text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                      className="px-2.5 py-1 text-zinc-300 hover:text-white hover:bg-[#232A3D] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Special Instructions Note */}
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                  <input
                    type="text"
                    maxLength={100}
                    value={notes}
                    onChange={(e) => onUpdateNotes && onUpdateNotes(item.id, e.target.value)}
                    placeholder="Kitchen note (e.g. less spicy, no onion)"
                    className="w-full text-[11px] bg-[#131826] px-2.5 py-1.5 rounded-lg border border-[#232A3D] text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-[#2F5BFF]"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Order CTA */}
        {cartItems.length > 0 && (
          <div className="px-5 py-4 bg-[#0B0E17] border-t border-[#232A3D] space-y-3">
            {error && (
              <p className="text-xs text-rose-400 font-semibold bg-rose-950/30 p-2.5 rounded-xl border border-rose-500/30">
                {error}
              </p>
            )}

            {/* Bill Breakdown */}
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal ({totalItemCount} dishes)</span>
                <span className="font-mono text-zinc-200">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Restaurant GST (5%)</span>
                <span className="font-mono text-zinc-200">₹{gst}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-white pt-1.5 border-t border-[#232A3D]">
                <span>Grand Total</span>
                <span className="font-mono text-base font-black text-[#2F5BFF]">
                  ₹{grandTotal}
                </span>
              </div>
            </div>

            {/* Payment Mode Note (Pay at Counter) */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#131826] border border-[#232A3D] text-[11px] text-zinc-300">
              <span className="flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-[#2F5BFF] flex-shrink-0" />
                <span>Payment: <strong>Pay at Counter / Waiter Bill</strong></span>
              </span>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                No Online PIN
              </span>
            </div>

            {/* Confirm & Send Order to Waiter Button */}
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#2F5BFF] via-[#3B82F6] to-[#1D4ED8] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-lg shadow-[#2F5BFF]/30 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Sending to Waiter...' : `Send Order to Waiter for Table ${selectedTable || '...'} (₹${grandTotal})`}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
