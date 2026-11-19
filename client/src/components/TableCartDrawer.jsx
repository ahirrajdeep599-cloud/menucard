import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Utensils, 
  Receipt,
  FileText,
  Sparkles,
  MapPin,
  Camera,
  QrCode
} from 'lucide-react';
import { createTableOrder } from '../utils/tableOrderingService';
import TableQrScannerModal from './TableQrScannerModal';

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
  const activeTable = tableNumber || (typeof window !== 'undefined' ? (sessionStorage.getItem('dd_active_table') || localStorage.getItem('dd_active_table')) : null);
  const [selectedTable, setSelectedTable] = useState(activeTable ? String(activeTable) : '1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [showManualSelection, setShowManualSelection] = useState(false);

  useEffect(() => {
    if (activeTable) {
      setSelectedTable(String(activeTable));
    }
  }, [activeTable]);

  if (!isOpen) return null;

  // Calculate pricing client-side for display (No GST as requested)
  const subtotal = cartItems.reduce((sum, { item, quantity }) => sum + (item.price * quantity), 0);
  const grandTotal = subtotal; // 0% GST
  const totalItemCount = cartItems.reduce((sum, { quantity }) => sum + quantity, 0);

  const handlePlaceOrder = async (overrideTable = null) => {
    if (cartItems.length === 0) return;

    // If table is not confirmed yet and manual mode wasn't requested, open camera scanner
    const resolvedTable = overrideTable || activeTable || (showManualSelection ? selectedTable : null);
    if (!resolvedTable) {
      setIsScannerOpen(true);
      return;
    }

    const finalTable = String(resolvedTable).trim();
    if (!finalTable) {
      setError("Please scan your table QR standee before placing order.");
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

      // Bind active table to this session
      try {
        sessionStorage.setItem('dd_active_table', finalTable);
        localStorage.setItem('dd_active_table', finalTable);
      } catch {}

      onClearCart();
      onOrderPlaced(newOrder);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to submit order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleScannerSuccess = (scannedTableNum) => {
    setIsScannerOpen(false);
    setSelectedTable(String(scannedTableNum));
    try {
      sessionStorage.setItem('dd_active_table', String(scannedTableNum));
      localStorage.setItem('dd_active_table', String(scannedTableNum));
    } catch {}
    // Automatically submit order for the verified table!
    handlePlaceOrder(String(scannedTableNum));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] bg-white border-t sm:border border-[#E2E6E2] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-[#173F35]" />

        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#E2E6E2] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF0EB] text-[#173F35] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#102F28]">
                  Table {activeTable || selectedTable || '...'} Order
                </h3>
                <span className="text-[10px] bg-[#EAF0EB] text-[#173F35] px-2 py-0.5 rounded-full font-bold">
                  Direct Order
                </span>
              </div>
              <p className="text-[11px] text-[#5A655E]">
                {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} selected • No PIN needed
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-[#F8F7F2] hover:bg-[#EAF0EB] text-[#5A655E] hover:text-[#173F35] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Table Number Display / Scanner Prompt */}
        <div className="px-5 py-3 bg-[#F8F7F2] border-b border-[#E2E6E2]">
          {activeTable ? (
            <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#E2E6E2] shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EAF0EB] text-[#173F35] flex items-center justify-center font-bold text-xs">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif font-black text-sm text-[#102F28] flex items-center gap-1.5">
                    <span>Table {activeTable}</span>
                  </h4>
                  <p className="text-[10px] text-[#5A655E]">
                    Order will be served directly to Table {activeTable}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className="text-[11px] font-bold text-[#173F35] bg-[#EAF0EB] px-2.5 py-1 rounded-lg border border-[#8FA99A]/40 flex items-center gap-1">
                  <span>🔒 Locked</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.removeItem('dd_active_table');
                    localStorage.removeItem('dd_active_table');
                    setSelectedTable('1');
                    setIsScannerOpen(true);
                  }}
                  className="text-[10px] font-bold text-[#173F35] hover:text-[#102F28] hover:underline px-1.5 py-1 flex items-center gap-1 cursor-pointer"
                  title="Scan a different table standee"
                >
                  <Camera className="w-3 h-3" />
                  <span>Re-scan</span>
                </button>
              </div>
            </div>
          ) : showManualSelection ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#102F28] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#173F35]" />
                  <span>Select Your Table Number:</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsScannerOpen(true)}
                  className="text-[11px] font-bold text-[#173F35] flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#173F35]" />
                  <span>Scan QR instead</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  placeholder="e.g. 4"
                  className="w-18 px-3 py-1.5 rounded-xl bg-white border border-[#E2E6E2] text-[#173F35] text-center font-bold text-sm focus:outline-none focus:border-[#173F35]"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none flex-1">
                  {['1', '2', '3', '4', '5', '6', '7', '8'].map((tNum) => (
                    <button
                      key={tNum}
                      type="button"
                      onClick={() => setSelectedTable(tNum)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex-shrink-0 ${
                        selectedTable === tNum
                          ? 'bg-[#173F35] text-white shadow-xs'
                          : 'bg-white text-[#5A655E] hover:text-[#102F28] border border-[#E2E6E2]'
                      }`}
                    >
                      T-{tNum}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-white border border-[#E2E6E2] shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#EAF0EB] text-[#173F35] flex items-center justify-center font-bold text-xs flex-shrink-0">
                  <QrCode className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-serif font-bold text-xs sm:text-sm text-[#102F28] truncate">
                    Table Standee Required
                  </h4>
                  <p className="text-[10px] text-[#5A655E] truncate">
                    Scan table QR to lock your table and place order
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="px-3 py-2 rounded-xl bg-[#173F35] hover:bg-[#102F28] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer flex-shrink-0"
              >
                <Camera className="w-3.5 h-3.5 text-[#8FA99A]" />
                <span>Scan QR</span>
              </button>
            </div>
          )}
        </div>

        {/* Cart Dishes List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="py-12 text-center text-[#5A655E]">
              <Utensils className="w-12 h-12 mx-auto mb-2 opacity-40 text-[#173F35]" />
              <p className="text-sm font-semibold text-[#102F28]">Your cart is empty</p>
              <p className="text-xs mt-0.5">Explore the menu and tap (+) to add dishes.</p>
            </div>
          ) : (
            cartItems.map(({ item, quantity, notes = '' }) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-white border border-[#E2E6E2] space-y-2.5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-1.5">
                      <span className="veg-indicator mt-1 flex-shrink-0 scale-75" />
                      <h4 className="font-semibold text-xs sm:text-sm text-[#102F28] leading-snug">
                        {item.name}
                      </h4>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span className="text-[#5A655E]">₹{item.price} each</span>
                      <span className="text-[#E2E6E2]">•</span>
                      <span className="font-bold text-[#173F35]">
                        ₹{item.price * quantity}
                      </span>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="inline-flex items-center rounded-xl bg-[#F8F7F2] border border-[#E2E6E2] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                      className="px-2.5 py-1 text-[#5A655E] hover:text-[#173F35] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-xs font-bold text-[#102F28] min-w-[1.5rem] text-center font-mono">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                      className="px-2.5 py-1 text-[#5A655E] hover:text-[#173F35] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Special Instructions Note */}
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#5A655E] flex-shrink-0" />
                  <input
                    type="text"
                    maxLength={100}
                    value={notes}
                    onChange={(e) => onUpdateNotes && onUpdateNotes(item.id, e.target.value)}
                    placeholder="Kitchen note (e.g. less spicy, no onion)"
                    className="w-full text-[11px] bg-[#F8F7F2] px-2.5 py-1.5 rounded-lg border border-[#E2E6E2] text-[#102F28] placeholder-[#5A655E] focus:outline-none focus:border-[#173F35]"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Order CTA */}
        {cartItems.length > 0 && (
          <div className="px-5 py-4 bg-white border-t border-[#E2E6E2] space-y-3">
            {error && (
              <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                {error}
              </p>
            )}

            {/* Bill Breakdown (No GST) */}
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#5A655E]">
                <span>Items Total ({totalItemCount} {totalItemCount === 1 ? 'dish' : 'dishes'})</span>
                <span className="font-semibold text-[#102F28] font-mono">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#102F28] pt-1.5 border-t border-[#E2E6E2]">
                <span>Total Amount (Pure Veg)</span>
                <span className="text-base font-black text-[#173F35] font-mono">
                  ₹{grandTotal}
                </span>
              </div>
            </div>

            {/* Payment Mode Note */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#EAF0EB] border border-[#8FA99A]/40 text-[11px] text-[#173F35]">
              <span className="flex items-center gap-1.5 font-bold">
                <Receipt className="w-4 h-4 flex-shrink-0 text-[#173F35]" />
                <span>Payment: <strong>Pay at Counter / Waiter Bill</strong></span>
              </span>
              <span className="text-[10px] text-[#173F35] font-bold bg-white px-2 py-0.5 rounded border border-[#8FA99A]/40">
                No PIN Needed
              </span>
            </div>

            {/* Back to Menu to Add More Items */}
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-[#F8F7F2] hover:bg-[#EAF0EB] text-[#173F35] font-bold text-xs border border-[#E2E6E2] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Forgot an item? Add More Dishes from Menu</span>
            </button>

            {/* Confirm & Send Order to Waiter Button */}
            <button
              type="button"
              onClick={() => handlePlaceOrder()}
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#173F35] hover:bg-[#102F28] text-white font-bold text-sm sm:text-base tracking-wide shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <span>Sending to Waiter...</span>
              ) : activeTable ? (
                <>
                  <Sparkles className="w-4 h-4 text-[#8FA99A]" />
                  <span>Send Order to Waiter for Table {activeTable} (₹{grandTotal})</span>
                </>
              ) : showManualSelection ? (
                <>
                  <Sparkles className="w-4 h-4 text-[#8FA99A]" />
                  <span>Send Order to Waiter for Table {selectedTable || '...'} (₹{grandTotal})</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 text-[#8FA99A]" />
                  <span>Scan Table QR to Place Order (₹{grandTotal})</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Table QR Camera Scanner Modal */}
      <TableQrScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onSuccess={handleScannerSuccess}
        onManualSelect={() => {
          setIsScannerOpen(false);
          setShowManualSelection(true);
        }}
      />
    </div>
  );
}
