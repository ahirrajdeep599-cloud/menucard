import React from 'react';
import { 
  QrCode, 
  HandPlatter, 
  KeyRound, 
  Sparkles, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function IsometricStorySection() {
  const steps = [
    {
      num: '01',
      title: 'Browse & Add Dishes',
      desc: 'Explore the digital menu and tap (+) to add delicacies to your cart.'
    },
    {
      num: '02',
      title: 'Enter Table Number',
      desc: 'Open cart, specify your table number, and tap "Send Order to Waiter".'
    },
    {
      num: '03',
      title: 'Waiter Approves',
      desc: 'Floor waiter approves your order directly. Zero PIN needed from you!'
    },
    {
      num: '04',
      title: 'Cooker Prepares on Line',
      desc: 'Kitchen chefs prepare each dish hot & fresh on the line.'
    },
    {
      num: '05',
      title: 'Cooker-to-Waiter Delivery',
      desc: 'Cooker marks cooked dishes; waiter delivers them hot to your table!'
    }
  ];

  return (
    <section className="relative my-8 px-4 sm:px-6 max-w-5xl mx-auto w-full">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#131826] to-[#0B0E17] border border-[#232A3D] shadow-2xl space-y-6">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2F5BFF]/15 border border-[#2F5BFF]/35 text-[11px] font-mono font-bold text-[#2F5BFF]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AUTHENTIC TABLE ORDERING SYSTEM</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">
            How Table Ordering Works
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            5 quick steps from table scan to hot food on your plate. Protected against shared links & fake orders.
          </p>
        </div>

        {/* Lightweight SVG Isometric Restaurant Table Diagram */}
        <div className="py-2 flex justify-center">
          <svg className="w-full max-w-md h-36" viewBox="0 0 500 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Floor Isometric Base */}
            <path d="M250 15 L460 75 L250 135 L40 75 Z" fill="#131826" stroke="#232A3D" strokeWidth="2" />
            <path d="M250 35 L420 85 L250 135 L80 85 Z" fill="#182033" stroke="#2F5BFF" strokeWidth="1" strokeDasharray="4 4" />

            {/* Isometric Table Top */}
            <polygon points="250,55 330,80 250,105 170,80" fill="#232A3D" stroke="#2F5BFF" strokeWidth="1.5" />
            {/* Table Legs */}
            <line x1="250" y1="105" x2="250" y2="125" stroke="#2F5BFF" strokeWidth="3" />
            <line x1="170" y1="80" x2="170" y2="100" stroke="#232A3D" strokeWidth="2" />
            <line x1="330" y1="80" x2="330" y2="100" stroke="#232A3D" strokeWidth="2" />

            {/* QR Standee On Table */}
            <rect x="242" y="62" width="16" height="20" rx="3" fill="#ffffff" />
            <rect x="245" y="65" width="10" height="14" fill="#0B0E17" />

            {/* Floating Device / Shield */}
            <circle cx="140" cy="50" r="18" fill="#2F5BFF" fillOpacity="0.2" stroke="#2F5BFF" strokeWidth="1.5" />
            <text x="140" y="55" textAnchor="middle" fill="#ffffff" fontSize="13" fontFamily="sans-serif">📱</text>

            {/* Floating Waiter Approval */}
            <circle cx="360" cy="50" r="18" fill="#F5A524" fillOpacity="0.2" stroke="#F5A524" strokeWidth="1.5" />
            <text x="360" y="55" textAnchor="middle" fill="#ffffff" fontSize="13" fontFamily="sans-serif">👨‍🍳</text>

            {/* Interactive Pulse Center */}
            <circle cx="250" cy="80" r="4" fill="#22C55E">
              <animate attributeName="r" values="3;9;3" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0.2;1" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        {/* 5-Step Progress Flow Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {steps.map((st, i) => (
            <div
              key={st.num}
              className="p-3.5 rounded-2xl bg-[#0B0E17] border border-[#232A3D] space-y-1.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black text-[#2F5BFF] bg-[#2F5BFF]/10 px-2 py-0.5 rounded-md">
                  {st.num}
                </span>
                {i < steps.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-600 hidden sm:block" />
                )}
              </div>
              <h4 className="font-bold text-xs text-white pt-1">
                {st.title}
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
