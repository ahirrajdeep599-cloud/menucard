import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Utensils, 
  Check, 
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

  return (
    <div className="my-6 p-5 rounded-3xl bg-[#131826] border border-[#2F5BFF]/40 shadow-[0_16px_40px_rgba(0,0,0,0.85)] space-y-4 animate-slide-up">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#232A3D]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-black text-[#2F5BFF] bg-[#2F5BFF]/15 px-2.5 py-1 rounded-lg border border-[#2F5BFF]/30">
            {latestOrder.orderNumber}
          </span>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <span>Table {latestOrder.tableId || tableNumber} Order Status</span>
              {isPendingWaiter && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
              {isApproved && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
            </h3>
            <p className="text-[11px] text-zinc-400">
              Placed {new Date(latestOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <button
          onClick={onAddMoreDishes}
          className="px-3 py-1.5 rounded-xl bg-[#2F5BFF]/20 hover:bg-[#2F5BFF]/30 text-[#2F5BFF] hover:text-white border border-[#2F5BFF]/40 text-xs font-bold transition-all cursor-pointer"
        >
          + Add More Items
        </button>
      </div>

      {/* Clean Status Banner (Customer sees Waiter Approval & Delivery, NO internal cooking status) */}
      <div className="p-3.5 rounded-2xl bg-[#0B0E17] border border-[#232A3D]">
        {isPendingWaiter && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-300">
                Order Sent! Waiting for Waiter Confirmation...
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                Floor waiter is reviewing Table {latestOrder.tableId || tableNumber} order. You do not need to enter any PIN.
              </p>
            </div>
          </div>
        )}

        {isApproved && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                <span>Order Confirmed by Waiter</span>
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </h4>
              <p className="text-xs text-zinc-300 mt-0.5">
                Your order is confirmed! Waiter will serve hot dishes directly to Table {latestOrder.tableId || tableNumber}.
              </p>
            </div>
          </div>
        )}

        {isServed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-blue-300">
                Food Delivered to Table {latestOrder.tableId || tableNumber}
              </h4>
              <p className="text-xs text-zinc-300 mt-0.5">
                Enjoy your meal! Please settle the bill at the counter or with the waiter when leaving.
              </p>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-300">
                Order Not Approved
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                Please call your floor waiter for assistance with Table {latestOrder.tableId || tableNumber}.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Ordered Items Summary */}
      <div className="p-3.5 rounded-2xl bg-[#0B0E17] border border-[#232A3D] space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
          <span>Items in Order ({latestOrder.items.length})</span>
          <span className="font-mono font-bold text-white">Grand Total: ₹{latestOrder.total}</span>
        </div>

        <div className="space-y-1.5 pt-1.5 border-t border-[#232A3D]">
          {latestOrder.items.map((it, i) => (
            <div key={i} className="flex items-center justify-between text-xs text-zinc-300">
              <span className="flex items-center gap-2">
                <span className="font-mono text-amber-400 font-bold">{it.quantity}x</span>
                <span className="font-medium text-white">{it.name}</span>
              </span>
              <span className="font-mono text-zinc-300">₹{it.price * it.quantity}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#232A3D] flex items-center justify-between text-[11px] text-zinc-400">
          <span className="flex items-center gap-1">
            <Receipt className="w-3.5 h-3.5 text-[#2F5BFF]" />
            <span>Pay at counter upon leaving</span>
          </span>
          <span className="text-emerald-400 font-semibold font-mono">
            Inc. 5% GST
          </span>
        </div>
      </div>
    </div>
  );
}
