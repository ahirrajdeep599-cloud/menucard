import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Flame, 
  Utensils, 
  Check, 
  Sparkles, 
  ChevronRight,
  ShieldCheck,
  Receipt
} from 'lucide-react';

export default function OrderTrackingSheet({
  orders = [], // list of orders placed for this table in current session
  tableNumber,
  onAddMoreDishes,
  onClose
}) {
  if (orders.length === 0) return null;

  const latestOrder = orders[0];

  // Pipeline stages: NEW -> COOKING -> READY -> SERVED
  const stages = [
    { key: 'NEW', label: 'Order Received', desc: 'Sent to Chef Vikram', icon: CheckCircle2 },
    { key: 'COOKING', label: 'Cooking on Line', desc: 'Fresh preparation', icon: Flame },
    { key: 'READY', label: 'Ready for Waiter', desc: 'Plated & garnishing', icon: Sparkles },
    { key: 'SERVED', label: 'Served at Table', desc: 'Enjoy your meal!', icon: Utensils }
  ];

  const getStageIndex = (status) => {
    switch (status) {
      case 'NEW': return 0;
      case 'COOKING': return 1;
      case 'READY': return 2;
      case 'SERVED': return 3;
      default: return 0;
    }
  };

  const currentStageIdx = getStageIndex(latestOrder.status);

  return (
    <div className="my-6 p-5 rounded-3xl bg-[#131826] border border-[#2F5BFF]/40 shadow-[0_16px_40px_rgba(0,0,0,0.85)] space-y-5 animate-slide-up">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#232A3D]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-black text-[#2F5BFF] bg-[#2F5BFF]/15 px-2.5 py-1 rounded-lg border border-[#2F5BFF]/30">
            {latestOrder.orderNumber}
          </span>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <span>Live Kitchen Tracker</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </h3>
            <p className="text-[11px] text-zinc-400">
              Table {tableNumber} • Updates in real-time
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

      {/* 4-Step Animated Pipeline */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {stages.map((stage, idx) => {
          const isDone = idx < currentStageIdx;
          const isCurrent = idx === currentStageIdx;
          const Icon = stage.icon;

          return (
            <div key={stage.key} className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-9 h-9 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center transition-all ${
                  isDone 
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30' 
                    : isCurrent 
                      ? 'bg-[#2F5BFF] text-white shadow-lg shadow-[#2F5BFF]/40 scale-105 animate-pulse' 
                      : 'bg-[#0B0E17] text-zinc-600 border border-[#232A3D]'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className={`text-[10px] sm:text-xs font-bold leading-tight ${
                isCurrent ? 'text-white' : isDone ? 'text-emerald-400' : 'text-zinc-500'
              }`}>
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Order Item Details Accordion */}
      <div className="p-3.5 rounded-2xl bg-[#0B0E17] border border-[#232A3D] space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
          <span>Items Ordered ({latestOrder.items.length})</span>
          <span className="font-mono font-bold text-white">Total: ₹{latestOrder.total}</span>
        </div>

        <div className="space-y-1 pt-1 border-t border-[#232A3D]">
          {latestOrder.items.map((it, i) => (
            <div key={i} className="flex items-center justify-between text-xs text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className="font-mono text-amber-400 font-bold">{it.quantity}x</span>
                <span>{it.name}</span>
              </span>
              <span className="font-mono text-zinc-400">₹{it.price * it.quantity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
