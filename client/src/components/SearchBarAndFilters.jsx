import React from 'react';
import { Search, X, Sparkles } from 'lucide-react';

export default function SearchBarAndFilters({
  searchQuery,
  setSearchQuery,
  totalResults
}) {
  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-5 pb-2">
      {/* Search Input Container */}
      <div className="relative w-full group">
        <div className="relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#173F35] transition-colors" />
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes, paneer, sizzlers, soups, rotis, desserts..."
            aria-label="Search menu dishes"
            className="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-white border border-[#E7EAE6] text-sm sm:text-base text-[#202923] placeholder-[#737B75] focus:outline-none focus:border-[#173F35] focus:ring-2 focus:ring-[#173F35]/10 transition-all duration-200 shadow-xs"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#737B75] hover:text-[#173F35] transition-colors cursor-pointer"
            >
              <span className="p-1 rounded-full bg-[#F7F8F5] hover:bg-[#EAF0EB] border border-[#E7EAE6]">
                <X className="w-3.5 h-3.5" />
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Info Bar: 100% Pure Veg & Dynamic Dish Counter */}
      <div className="mt-3.5 flex items-center justify-between text-xs px-0.5 gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAF0EB] border border-[#8FA99A]/30 text-[#173F35] font-semibold shadow-xs">
          <span className="veg-indicator scale-90" />
          <span>100% Pure Vegetarian</span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E7EAE6] text-[#737B75] font-semibold shadow-xs">
          <Sparkles className="w-3 h-3 text-[#173F35]" />
          <span>
            <strong className="text-[#173F35] font-bold">{totalResults}</strong>{' '}
            {totalResults === 1 ? 'dish' : 'dishes'}
          </span>
        </div>
      </div>
    </div>
  );
}
