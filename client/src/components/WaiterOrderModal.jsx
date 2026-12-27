import React from 'react';
import { ArrowLeft, Info } from 'lucide-react';

export default function WaiterOrderModal({
  cartItems = [],
  totalItems = 0,
  totalPrice = 0,
  currencySymbol = '₹',
  settings,
  onBackToCart
}) {
  const hotelName = settings?.hotelName || 'Olivea Cafe And Restaurant';
  const logoUrl = settings?.logoUrl || '/uploads/branding/olivea-logo.jpg';

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F7F2] text-[#202923] flex flex-col overflow-y-auto animate-fade-in">
      {/* Top Sticky Return Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E2E6E2] px-4 sm:px-6 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToCart}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F8F7F2] hover:bg-[#EAF0EB] border border-[#E2E6E2] text-[#173F35] text-xs sm:text-sm font-bold active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#173F35]" />
            <span>Back to Selection</span>
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF0EB] border border-[#8FA99A]/40 text-[#173F35] text-[11px] font-bold">
            <span className="veg-indicator scale-75" />
            <span>100% Pure Veg</span>
          </div>
        </div>
      </header>

      {/* Main Digital Food Selection Slip */}
      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-between gap-6">
        <div className="rounded-3xl bg-white border border-[#E2E6E2] shadow-xl overflow-hidden">
          {/* Top Forest Green Strip */}
          <div className="h-2 w-full bg-[#173F35]" />

          {/* Branding & Waiter Heading */}
          <div className="px-5 sm:px-8 pt-6 pb-5 text-center border-b border-[#E2E6E2] bg-[#F8F7F2]/60">
            {/* Restaurant Logo */}
            <div className="inline-block p-1 rounded-full bg-white border-2 border-[#173F35]/20 shadow-sm mb-3">
              <img
                src={logoUrl}
                alt={hotelName}
                className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-full bg-black"
                onError={(e) => {
                  const fallback = '/uploads/branding/olivea-logo.jpg';
                  if (!e.target.dataset.retried) {
                    e.target.dataset.retried = '1';
                    e.target.src = fallback;
                  }
                }}
              />
            </div>

            <p className="font-serif text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-[#173F35]">
              {hotelName}
            </p>

            <h1 className="mt-2 font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-wide text-[#102F28]">
              PLEASE TAKE MY ORDER
            </h1>

            <p className="mt-1.5 text-xs sm:text-sm font-bold uppercase tracking-[0.15em] text-[#5A655E]">
              CUSTOMER FOOD SELECTION
            </p>
          </div>

          {/* Large Readable Food Items List */}
          <div className="px-5 sm:px-8 py-4 divide-y divide-[#E2E6E2]">
            {cartItems.map(({ item, quantity }, index) => (
              <div
                key={item.id}
                className="py-3.5 sm:py-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <span className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-[#EAF0EB] border border-[#8FA99A]/40 text-[#173F35] text-xs font-extrabold flex items-center justify-center">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-2">
                      <span className="veg-indicator mt-1.5 flex-shrink-0 scale-90" />
                      <h2 className="font-sans text-lg sm:text-xl font-extrabold text-[#102F28] leading-snug break-words">
                        {item.name}
                      </h2>
                    </div>

                    <p className="mt-1 text-xs sm:text-sm text-[#5A655E] font-medium pl-6">
                      {currencySymbol}{item.price} × {quantity}
                    </p>
                  </div>
                </div>

                {/* Quantity Badge & Line Total */}
                <div className="flex flex-col items-end flex-shrink-0 gap-1">
                  <span className="px-3 py-1 rounded-xl bg-[#173F35] text-white font-black text-base sm:text-lg shadow-sm font-mono">
                    × {quantity}
                  </span>
                  <span className="font-mono text-sm sm:text-base font-bold text-[#173F35]">
                    {currencySymbol}{item.price * quantity}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Total Strip */}
          <div className="px-5 sm:px-8 py-5 bg-[#F8F7F2] border-t border-[#E2E6E2] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs uppercase tracking-[0.15em] text-[#5A655E] font-bold block">
                {totalItems} {totalItems === 1 ? 'Dish' : 'Dishes'} Selected
              </span>
              <span className="font-serif text-lg sm:text-xl font-extrabold text-[#102F28] tracking-wider">
                TOTAL
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-4xl font-black text-[#173F35]">
              {currencySymbol}{totalPrice}
            </div>
          </div>

          {/* Explicit Disclaimer Note */}
          <div className="px-5 sm:px-8 py-4 bg-[#EAF0EB] border-t border-[#8FA99A]/40 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#173F35] flex-shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#102F28] font-medium leading-relaxed">
              <strong className="text-[#173F35]">NOTE:</strong> This is only a food selection list for the waiter to read. Please show this screen to your waiter to place your order.
            </p>
          </div>
        </div>

        {/* Bottom Return Button */}
        <button
          type="button"
          onClick={onBackToCart}
          className="w-full py-3.5 rounded-2xl bg-white hover:bg-[#EAF0EB] border border-[#E2E6E2] text-[#173F35] font-bold text-sm sm:text-base flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 text-[#173F35]" />
          <span>Back to Selection (Edit Items)</span>
        </button>
      </main>
    </div>
  );
}
