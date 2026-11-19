import React, { useState } from 'react';
import { Utensils, Award, Plus, Minus } from 'lucide-react';

function DishThumbnail({ imageUrl, name }) {
  const [imageError, setImageError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (!imageUrl || imageError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F7F8F5] text-[#173F35] p-2 text-center border-b border-[#E7EAE6]">
        <div className="w-9 h-9 rounded-full bg-[#EAF0EB] border border-[#8FA99A]/30 flex items-center justify-center mb-1.5 shadow-xs">
          <Utensils className="w-4 h-4 text-[#173F35]" />
        </div>
        <span className="font-serif text-[9px] sm:text-[10px] text-[#173F35] font-semibold tracking-wider uppercase leading-tight">
          Dining Delight
        </span>
      </div>
    );
  }

  return (
    <>
      {!isLoaded && (
        <div className="absolute inset-0 bg-[#F7F8F5] animate-pulse" />
      )}
      <img
        src={imageUrl}
        alt={name}
        loading="lazy"
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => setImageError(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out will-change-transform group-hover:scale-105 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  );
}

function MenuItemCard({
  item,
  currencySymbol = '₹',
  quantity = 0,
  onUpdateQuantity,
  onItemClick
}) {
  const {
    id,
    name,
    price,
    categoryId,
    isBestseller = false,
    isAvailable = true,
    imageUrl
  } = item;

  const isChefSpecial =
    Boolean(isBestseller) ||
    categoryId === 'cat-chef-special';

  const handleAdd = (e) => {
    e.stopPropagation();
    if (onUpdateQuantity) onUpdateQuantity(id, quantity + 1);
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    if (onUpdateQuantity) onUpdateQuantity(id, Math.max(0, quantity - 1));
  };

  return (
    <article
      onClick={() => onItemClick && onItemClick(item)}
      className={`relative group flex flex-col justify-between p-2.5 sm:p-3.5 rounded-2xl cursor-pointer overflow-hidden bg-white border transition-all duration-200 ${
        quantity > 0
          ? 'border-[#173F35] shadow-md ring-1 ring-[#173F35]/20'
          : 'border-[#E7EAE6] hover:border-[#8FA99A] hover:shadow-md'
      } ${!isAvailable ? 'opacity-65 grayscale-[30%]' : ''}`}
    >
      {/* Food Photo Container */}
      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#F7F8F5] border border-[#E7EAE6]">
        <DishThumbnail key={imageUrl || 'no-img'} imageUrl={imageUrl} name={name} />

        {/* 100% Pure Veg Indicator Badge */}
        <div
          className="absolute top-2 left-2 bg-white/95 backdrop-blur-xs p-1 rounded-md border border-[#E7EAE6] shadow-xs"
          title="100% Pure Vegetarian"
        >
          <span className="veg-indicator block scale-90" />
        </div>

        {/* Chef's Special Badge where applicable */}
        {isChefSpecial && isAvailable && (
          <div className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#173F35] text-white text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shadow-xs">
            <Award className="w-2.5 h-2.5 text-amber-400 flex-shrink-0" />
            <span className="hidden xs:inline sm:inline">Special</span>
          </div>
        )}

        {/* Sold Out Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] flex items-center justify-center p-1">
            <span className="px-2.5 py-1 rounded-lg bg-[#202923] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Dish Name, Price & Add/Stepper Button */}
      <div className="mt-2.5 sm:mt-3 flex-1 flex flex-col justify-between">
        <h3 className="font-sans font-semibold text-xs sm:text-sm text-[#202923] group-hover:text-[#173F35] transition-colors leading-snug line-clamp-2 min-h-[2.2rem]">
          {name}
        </h3>

        <div className="mt-2 pt-2 border-t border-[#E7EAE6] flex items-center justify-between gap-1.5">
          {/* Price */}
          <div className="flex items-baseline gap-0.5 min-w-0">
            <span className="text-xs text-[#173F35] font-semibold">{currencySymbol}</span>
            <span className="font-sans text-sm sm:text-base font-bold text-[#102F28] tracking-tight">
              {price}
            </span>
          </div>

          {/* Add (+) or Active Quantity Stepper (- qty +) */}
          {isAvailable && (
            quantity > 0 ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center rounded-xl bg-[#173F35] text-white shadow-xs flex-shrink-0 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={handleDecrement}
                  aria-label={`Decrease quantity of ${name}`}
                  className="px-2 py-1 hover:bg-black/15 active:bg-black/25 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
                <span className="px-1.5 text-xs font-bold min-w-[1.2rem] text-center select-none">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleAdd}
                  aria-label={`Increase quantity of ${name}`}
                  className="px-2 py-1 hover:bg-black/15 active:bg-black/25 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                aria-label={`Add ${name} to cart`}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#EAF0EB] hover:bg-[#173F35] text-[#173F35] hover:text-white border border-[#8FA99A]/30 hover:border-transparent text-[11px] sm:text-xs font-semibold transition-all active:scale-95 flex-shrink-0 cursor-pointer shadow-2xs"
              >
                <span>Add</span>
                <Plus className="w-3 h-3 stroke-[2.5]" />
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );
}

export default React.memo(MenuItemCard);
