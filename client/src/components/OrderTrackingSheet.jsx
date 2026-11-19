import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Utensils, 
  Sparkles, 
  Receipt,
  AlertCircle
} from 'lucide-react';

export default function OrderTrackingSheet({
  orders = [], // list of orders placed for this table in current session
  tableNumber,
  onAddMoreDishes,
  onClose
}) {
  if (orders.length === 0) return null;

  const latestOrder = orders[0];
  const isPendingWaiter = latestOrder.status === 'PENDING_WAITER';
  const isApproved = latestOrder.status === 'NEW' || latestOrder.status === 'COOKING' || latestOrder.status === 'APPROVED' || latestOrder.status === 'READY';
  const isServed = latestOrder.status === 'SERVED';
  const isRejected = latestOrder.status === 'REJECTED';

  const orderTotal = latestOrder.subtotal || latestOrder.total || 0;

  return (
    <div className="my-6 p-4 sm:p-5 rounded-3xl bg-white border-2 border-[#173F35]/20 shadow-[0_12px_32px_rgba(23,63,53,0.12)] space-y-4 animate-slide-up">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E2E6E2]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-black text-[#173F35] bg-[#EAF0EB] px-2.5 py-1 rounded-lg border border-[#8FA99A]/40">
            {latestOrder.orderNumber}
          </span>
          <div>
            <h3 className="font-serif font-bold text-sm sm:text-base text-[#102F28] flex items-center gap-1.5">
              <span>Table {latestOrder.tableId || tableNumber} Order Status</span>
              {isPendingWaiter && <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />}
              {isApproved && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
            </h3>
            <p className="text-[11px] text-[#5A655E]">
              Placed {new Date(latestOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <button
          onClick={onAddMoreDishes}
          className="px-3 py-1.5 rounded-xl bg-[#EAF0EB] hover:bg-[#173F35] text-[#173F35] hover:text-white border border-[#8FA99A]/40 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
        >
          + Add More Items
        </button>
      </div>

      {/* Clean Status Banner (Customer sees Waiter Approval & Delivery) */}
      <div className="p-3.5 rounded-2xl bg-[#F8F7F2] border border-[#E2E6E2]">
        {isPendingWaiter && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-800">
                Order Sent! Waiting for Waiter Confirmation...
              </h4>
              <p className="text-xs text-[#5A655E] mt-0.5">
                Floor waiter is reviewing Table {latestOrder.tableId || tableNumber} order. You do not need to enter any PIN.
              </p>
            </div>
          </div>
        )}

        {isApproved && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF0EB] text-[#173F35] border border-[#8FA99A]/40 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#102F28] flex items-center gap-1.5">
                <span>Order Confirmed by Waiter</span>
                <Sparkles className="w-4 h-4 text-[#8FA99A]" />
              </h4>
              <p className="text-xs text-[#5A655E] mt-0.5">
                Your order is confirmed! Waiter will serve hot dishes directly to Table {latestOrder.tableId || tableNumber}.
              </p>
            </div>
          </div>
        )}

        {isServed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF0EB] text-[#173F35] border border-[#8FA99A]/40 flex items-center justify-center flex-shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#102F28]">
                Food Delivered to Table {latestOrder.tableId || tableNumber}
              </h4>
              <p className="text-xs text-[#5A655E] mt-0.5">
                Enjoy your meal! Please settle the bill at the counter or with the waiter when leaving.
              </p>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-700 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-800">
                Order Not Approved
              </h4>
              <p className="text-xs text-[#5A655E] mt-0.5">
                Please call your floor waiter for assistance with Table {latestOrder.tableId || tableNumber}.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Ordered Items Summary */}
      <div className="p-3.5 rounded-2xl bg-[#F8F7F2] border border-[#E2E6E2] space-y-2">
        <div className="flex items-center justify-between text-xs text-[#5A655E] font-medium">
          <span>Items in Order ({latestOrder.items.length})</span>
          <span className="font-mono font-bold text-[#102F28] text-sm">Grand Total: ₹{orderTotal}</span>
        </div>

        <div className="space-y-1.5 pt-1.5 border-t border-[#E2E6E2]">
          {latestOrder.items.map((it, i) => (
            <div key={i} className="flex items-center justify-between text-xs text-[#202923]">
              <span className="flex items-center gap-2">
                <span className="font-mono text-[#173F35] font-bold">{it.quantity}x</span>
                <span className="font-medium text-[#102F28]">{it.name}</span>
              </span>
              <span className="font-mono text-[#5A655E]">₹{it.price * it.quantity}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#E2E6E2] flex items-center justify-between text-[11px] text-[#5A655E]">
          <span className="flex items-center gap-1">
            <Receipt className="w-3.5 h-3.5 text-[#173F35]" />
            <span>Pay at counter upon leaving</span>
          </span>
          <span className="text-[#173F35] font-semibold font-mono">
            Pure Veg • No GST
          </span>
        </div>
      </div>
    </div>
  );
}
