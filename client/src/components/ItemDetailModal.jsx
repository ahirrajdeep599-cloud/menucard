import React, { useState } from 'react';
import { X, Utensils, Award, Plus, Minus } from 'lucide-react';

export default function ItemDetailModal({
  item,
  categoryName,
  currencySymbol = '₹',
  quantity = 0,
  onUpdateQuantity,
  onClose
}) {
  const [imageError, setImageError] = useState(false);

  if (!item) return null;

  const {
    name,
    price,
    categoryId,
    isBestseller = false,
    isAvailable = true,
    imageUrl
  } = item;

  const isChefSpecial = Boolean(isBestseller) || categoryId === 'cat-chef-special';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white border border-[#E7EAE6] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 p-2 rounded-full bg-white/90 hover:bg-white text-[#202923] border border-[#E7EAE6] shadow-sm transition-all active:scale-90 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Food Photo */}
        <div className="relative w-full h-64 sm:h-72 bg-[#F7F8F5] flex-shrink-0">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={name}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#F7F8F5] text-[#173F35] p-6 text-center border-b border-[#E7EAE6]">
              <div className="w-16 h-16 rounded-2xl bg-[#EAF0EB] border border-[#8FA99A]/30 flex items-center justify-center mb-3 shadow-xs">
                <Utensils className="w-7 h-7 text-[#173F35]" />
              </div>
              <span className="font-serif text-sm font-bold text-[#102F28] tracking-wider uppercase">
                Dining Delight Kitchen
              </span>
              <span className="text-xs text-[#737B75] mt-1 max-w-xs">
                Prepared fresh to order using 100% vegetarian ingredients
              </span>
            </div>
          )}

          {/* Badges Over Image */}
          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            {isChefSpecial && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#173F35] text-white text-xs font-semibold shadow-md">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>Chef's Special</span>
              </span>
            )}

            {!isAvailable && (
              <span className="bg-[#202923] text-white px-2.5 py-1 rounded-lg text-xs font-bold uppercase shadow-md">
                Temporarily Sold Out
              </span>
            )}
          </div>
        </div>

        {/* Details Body */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {categoryName && (
            <span className="text-[11px] uppercase tracking-wider text-[#173F35] font-bold">
              {categoryName}
            </span>
          )}

          <div className="mt-1.5 flex items-start gap-2.5">
            <span
              className="mt-1.5 flex-shrink-0 veg-indicator"
              title="100% Pure Vegetarian"
            />
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#102F28] leading-snug">
              {name}
            </h2>
          </div>

          {/* Price Highlight & CTA */}
          <div className="mt-5 flex flex-wrap items-center justify-between pt-4 border-t border-[#E7EAE6] gap-3">
            <div>
              <span className="text-[11px] text-[#737B75] uppercase tracking-wider block font-medium">Price</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-base text-[#173F35] font-semibold">{currencySymbol}</span>
                <span className="font-sans text-2xl sm:text-3xl font-bold text-[#102F28]">
                  {price}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {isAvailable !== false && onUpdateQuantity && (
                quantity > 0 ? (
                  <div className="inline-flex items-center rounded-xl bg-[#173F35] text-white shadow-xs overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-black/15 active:scale-90 transition-all cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                    <span className="min-w-[28px] text-center text-sm font-bold text-white tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-black/15 active:scale-90 transition-all cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173F35] hover:bg-[#102F28] text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Add to Cart</span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-[#F7F8F5] hover:bg-[#EAF0EB] text-[#202923] border border-[#E7EAE6] text-xs sm:text-sm font-medium transition-all active:scale-95 cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
