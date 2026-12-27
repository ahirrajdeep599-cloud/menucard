import React from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, Utensils, HandPlatter } from 'lucide-react';

export default function CartModal({
  cartItems = [],
  totalItems = 0,
  totalPrice = 0,
  currencySymbol = '₹',
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onClose,
  onShowToWaiter
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] bg-white border-t sm:border border-[#E2E6E2] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Forest Green Accent Strip */}
        <div className="h-1.5 w-full bg-[#173F35]" />

        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E2E6E2] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF0EB] text-[#173F35] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-[#102F28]">
                Your Food Selection
              </h3>
              <p className="text-[11px] text-[#5A655E]">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} selected • Show to waiter at your table
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-2 rounded-full bg-[#F8F7F2] hover:bg-[#EAF0EB] text-[#5A655E] hover:text-[#173F35] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 bg-[#F8F7F2]/50">
          {cartItems.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBag className="w-12 h-12 text-[#173F35]/35 mx-auto mb-3" />
              <h4 className="font-serif text-base font-bold text-[#102F28]">
                Your selection list is empty
              </h4>
              <p className="text-xs text-[#5A655E] mt-1">
                Tap Add (+) on dishes from the menu to build your list for the waiter.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#173F35] text-white text-xs font-bold cursor-pointer hover:bg-[#102F28] transition-all"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            cartItems.map(({ item, quantity }) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#E2E6E2] shadow-xs"
              >
                {/* Dish Image Thumbnail */}
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#F8F7F2] border border-[#E2E6E2] flex-shrink-0 flex items-center justify-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Utensils className="w-5 h-5 text-[#173F35]/45" />
                  )}
                </div>

                {/* Dish Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-1.5">
                    <span className="veg-indicator mt-1 flex-shrink-0 scale-75" />
                    <h4 className="font-semibold text-xs sm:text-sm text-[#102F28] leading-snug line-clamp-2">
                      {item.name}
                    </h4>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <span className="text-[#5A655E]">
                      {currencySymbol}{item.price} each
                    </span>
                    <span className="text-[#E2E6E2]">•</span>
                    <span className="font-bold text-[#173F35]">
                      {currencySymbol}{item.price * quantity}
                    </span>
                  </div>
                </div>

                {/* Stepper + Delete */}
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <div className="inline-flex items-center rounded-xl bg-[#F8F7F2] border border-[#E2E6E2] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                      aria-label={`Decrease ${item.name}`}
                      className="px-2.5 py-1.5 text-[#5A655E] hover:text-[#173F35] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-xs font-extrabold text-[#102F28] min-w-[1.5rem] text-center font-mono">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                      aria-label={`Increase ${item.name}`}
                      className="px-2.5 py-1.5 text-[#5A655E] hover:text-[#173F35] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="inline-flex items-center gap-1 text-[10px] text-rose-500 hover:text-rose-700 cursor-pointer transition-colors pr-1 font-medium"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & SHOW TO WAITER CTA */}
        {cartItems.length > 0 && (
          <div className="px-5 py-4 bg-white border-t border-[#E2E6E2] space-y-3">
            {/* Estimated Total & Clear Cart */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#5A655E] font-semibold block">
                  Selection Total ({totalItems} {totalItems === 1 ? 'Item' : 'Items'})
                </span>
                <span className="font-mono text-xl sm:text-2xl font-black text-[#173F35]">
                  {currencySymbol}{totalPrice}
                </span>
              </div>

              <button
                type="button"
                onClick={onClearCart}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F8F7F2] hover:bg-rose-50 border border-[#E2E6E2] hover:border-rose-200 text-xs font-semibold text-[#5A655E] hover:text-rose-600 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear List</span>
              </button>
            </div>

            {/* Prominent Forest Green SHOW TO WAITER Button */}
            <button
              type="button"
              onClick={onShowToWaiter}
              className="w-full py-3.5 rounded-2xl bg-[#173F35] hover:bg-[#102F28] text-white font-bold text-sm sm:text-base tracking-wide shadow-md active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <HandPlatter className="w-5 h-5 text-[#8FA99A]" />
              <span>SHOW TO WAITER</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs font-semibold text-[#173F35] hover:text-[#102F28] transition-colors cursor-pointer"
            >
              + Add More Dishes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
