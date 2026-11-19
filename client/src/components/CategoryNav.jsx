import React, { useRef, useEffect, useState } from 'react';
import { LayoutGrid, ChevronDown, X, ChevronRight, Sparkles, UtensilsCrossed, Award } from 'lucide-react';

export default function CategoryNav({ categories = [], activeCategory, onSelectCategory }) {
  const containerRef = useRef(null);
  const activeTabRef = useRef(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // Auto-scroll active tab into center smoothly on mobile & desktop
  useEffect(() => {
    if (activeTabRef.current && containerRef.current) {
      const container = containerRef.current;
      const tab = activeTabRef.current;
      const containerWidth = container.offsetWidth;
      const tabOffset = tab.offsetLeft;
      const tabWidth = tab.offsetWidth;

      container.scrollTo({
        left: tabOffset - containerWidth / 2 + tabWidth / 2,
        behavior: 'smooth'
      });
    }
  }, [activeCategory]);

  const chefSpecialCategory = categories.find(
    (c) => c.id === 'cat-chef-special' || c.name.toLowerCase().includes("chef")
  );
  const otherCategories = categories.filter((c) => c.id !== chefSpecialCategory?.id);

  return (
    <>
      {/* Premium Sticky Navigation Bar */}
      <nav
        aria-label="Menu Categories"
        className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#E2E6E2] py-2.5 px-3 sm:px-6 shadow-xs"
      >
        <div className="max-w-5xl mx-auto flex items-center gap-2 sm:gap-3">
          {/* 1. "Categories" Drawer Trigger */}
          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex-shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#173F35] hover:bg-[#102F28] text-white shadow-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#8FA99A]" />
            <span>Categories</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </button>

          {/* Clean Divider */}
          <div className="w-px h-6 bg-[#E2E6E2] flex-shrink-0" />

          {/* 2. Smooth Horizontal Scrollable Navigation Strip */}
          <div className="relative flex-1 overflow-hidden min-w-0">
            <div
              ref={containerRef}
              className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 pr-8"
            >
              {/* "All Dishes" Tab */}
              <button
                ref={activeCategory === 'ALL' ? activeTabRef : null}
                onClick={() => onSelectCategory('ALL')}
                className={`relative flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeCategory === 'ALL'
                    ? 'bg-[#173F35] text-white shadow-sm ring-1 ring-[#173F35]/20'
                    : 'bg-[#F8F7F2] hover:bg-white text-[#5A655E] hover:text-[#102F28] border border-[#E2E6E2]'
                }`}
              >
                <UtensilsCrossed className={`w-3.5 h-3.5 ${activeCategory === 'ALL' ? 'text-[#8FA99A]' : 'text-[#5A655E]'}`} />
                <span>All Dishes</span>
              </button>

              {/* Dedicated Chef's Special Tab */}
              {chefSpecialCategory && (
                <button
                  ref={activeCategory === chefSpecialCategory.id ? activeTabRef : null}
                  onClick={() => onSelectCategory(chefSpecialCategory.id)}
                  className={`relative flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeCategory === chefSpecialCategory.id
                      ? 'bg-[#173F35] text-white shadow-sm ring-1 ring-[#173F35]/20'
                      : 'bg-[#EAF0EB] hover:bg-[#dce6de] text-[#173F35] border border-[#8FA99A]/40'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  <span>{chefSpecialCategory.name.replace(/^⭐\s*/, '')}</span>
                  {chefSpecialCategory.count !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold font-mono ${
                        activeCategory === chefSpecialCategory.id
                          ? 'bg-[#EAF0EB] text-[#173F35]'
                          : 'bg-white text-[#173F35] border border-[#8FA99A]/40'
                      }`}
                    >
                      {chefSpecialCategory.count}
                    </span>
                  )}
                </button>
              )}

              {/* Remaining Dynamic Categories */}
              {otherCategories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    ref={isActive ? activeTabRef : null}
                    onClick={() => onSelectCategory(cat.id)}
                    className={`relative flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#173F35] text-white shadow-sm ring-1 ring-[#173F35]/20'
                        : 'bg-[#F8F7F2] hover:bg-white text-[#5A655E] hover:text-[#102F28] border border-[#E2E6E2]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {cat.count !== undefined && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold font-mono ${
                          isActive
                            ? 'bg-[#EAF0EB] text-[#173F35]'
                            : 'bg-white text-[#5A655E] border border-[#E2E6E2]'
                        }`}
                      >
                        {cat.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Gradient Fade */}
            <button
              type="button"
              onClick={() => setShowCategoryModal(true)}
              aria-label="Open all categories"
              className="absolute right-0 top-0 bottom-0 w-9 bg-gradient-to-l from-white via-white/80 to-transparent flex items-center justify-end pr-0.5 text-[#173F35] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 opacity-75" />
            </button>
          </div>
        </div>
      </nav>

      {/* 3. Full Category Drawer Modal */}
      {showCategoryModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
          onClick={() => setShowCategoryModal(false)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[85vh] bg-white border border-[#E2E6E2] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-hidden animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-[#E2E6E2]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EAF0EB] text-[#173F35] flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#102F28]">
                    Menu Categories ({categories.length})
                  </h3>
                  <p className="text-xs text-[#5A655E]">
                    Select a section to browse dishes
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="p-2 rounded-full bg-[#F8F7F2] hover:bg-[#EAF0EB] text-[#5A655E] hover:text-[#173F35] transition-colors cursor-pointer"
                aria-label="Close categories"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-4 overflow-y-auto pr-1 max-h-[60vh]">
              {/* All Dishes Card */}
              <button
                onClick={() => {
                  onSelectCategory('ALL');
                  setShowCategoryModal(false);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1.5 cursor-pointer active:scale-95 ${
                  activeCategory === 'ALL'
                    ? 'bg-[#173F35] border-[#173F35] text-white font-bold shadow-xs'
                    : 'bg-[#F8F7F2] border-[#E2E6E2] hover:border-[#8FA99A] text-[#102F28]'
                }`}
              >
                <span className="text-xs sm:text-sm font-bold flex items-center gap-1.5">
                  <Sparkles className={`w-3.5 h-3.5 ${activeCategory === 'ALL' ? 'text-[#8FA99A]' : 'text-[#173F35]'}`} />
                  <span>All Dishes</span>
                </span>
                <span className={`text-[10px] ${activeCategory === 'ALL' ? 'text-[#EAF0EB]' : 'text-[#5A655E]'}`}>
                  Full restaurant menu
                </span>
              </button>

              {/* Each Category Card */}
              {categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      onSelectCategory(cat.id);
                      setShowCategoryModal(false);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1.5 cursor-pointer active:scale-95 ${
                      isActive
                        ? 'bg-[#173F35] border-[#173F35] text-white font-bold shadow-xs'
                        : 'bg-[#F8F7F2] border-[#E2E6E2] hover:border-[#8FA99A] text-[#102F28]'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-bold line-clamp-2 leading-snug">
                      {cat.name}
                    </span>
                    {cat.count !== undefined && (
                      <span className={`text-[10px] font-medium font-mono ${isActive ? 'text-[#EAF0EB]' : 'text-[#5A655E]'}`}>
                        {cat.count} {cat.count === 1 ? 'dish' : 'dishes'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
