import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import HeroSection from '../components/HeroSection';
import CategoryNav from '../components/CategoryNav';
import SearchBarAndFilters from '../components/SearchBarAndFilters';
import MenuItemCard from '../components/MenuItemCard';
import GoogleReviewSection from '../components/GoogleReviewSection';
import Footer from '../components/Footer';
import ItemDetailModal from '../components/ItemDetailModal';
import CartModal from '../components/CartModal';
import WaiterOrderModal from '../components/WaiterOrderModal';
import { api } from '../utils/api';
import defaultMenuData from '../data/defaultMenu.json';
import { 
  Sparkles, 
  UtensilsCrossed, 
  AlertCircle, 
  RefreshCw, 
  ShoppingCart,
  CheckCircle,
  X
} from 'lucide-react';

const CART_STORAGE_KEY = 'dd_waiter_cart';

function loadInitialCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned = {};
    for (const [id, qty] of Object.entries(parsed)) {
      const n = Number(qty);
      if (Number.isInteger(n) && n > 0) {
        cleaned[id] = n;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export default function CustomerMenuView({ onNavigateAdmin }) {
  const [data, setData] = useState(defaultMenuData || { settings: null, categories: [], items: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  const [cart, setCart] = useState(loadInitialCart);

  // Selection & Show-to-Waiter Modal States
  const [showCartModal, setShowCartModal] = useState(false);
  const [showWaiterModal, setShowWaiterModal] = useState(false);

  const menuContainerRef = useRef(null);
  const currencySymbol = data.settings?.currencySymbol || '₹';

  // Persist customer dish selection locally
  useEffect(() => {
    try {
      if (Object.keys(cart).length === 0) {
        window.localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      }
    } catch {}
  }, [cart]);

  const fetchMenu = useCallback(async () => {
    try {
      const res = await api.getMenu();
      if (res && res.items && res.items.length > 0) {
        setData(res);
      }
    } catch (err) {
      console.info("Using bundled menu catalog");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
    const unsubscribe = api.subscribeMenu((updatedMenu) => {
      if (updatedMenu && Array.isArray(updatedMenu.items) && updatedMenu.items.length > 0) {
        setData(updatedMenu);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [fetchMenu]);

  const handleUpdateQuantity = useCallback((itemId, nextQuantity) => {
    setCart((prev) => {
      const qty = Math.floor(Number(nextQuantity) || 0);
      if (qty <= 0) {
        if (!(itemId in prev)) return prev;
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: qty };
    });
  }, []);

  const handleClearCart = useCallback(() => {
    setCart({});
  }, []);

  const handleRemoveItem = useCallback((itemId) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }, []);

  // Cart derivation
  const { cartItems, totalCartItems, totalCartPrice } = useMemo(() => {
    const itemsById = new Map((data.items || []).map((item) => [item.id, item]));
    const resolved = [];
    let count = 0;
    let total = 0;

    for (const [itemId, qty] of Object.entries(cart)) {
      const item = itemsById.get(itemId);
      if (!item || item.isAvailable === false) continue;
      const numericPrice = Number(item.price) || 0;
      resolved.push({ item, quantity: qty });
      count += qty;
      total += numericPrice * qty;
    }

    return {
      cartItems: resolved,
      totalCartItems: count,
      totalCartPrice: total
    };
  }, [cart, data.items]);

  // Filter items (popular/special dishes always first)
  const filteredItems = useMemo(() => {
    let items = [...(data.items || [])];
    if (activeCategory !== 'ALL') {
      items = items.filter(i => i.categoryId === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter(i => (i.name && i.name.toLowerCase().includes(q)));
    }
    return items.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
  }, [data.items, activeCategory, searchQuery]);

  // Group items by category (popular/special dishes first in every category)
  const categorySections = useMemo(() => {
    if (activeCategory !== 'ALL' || searchQuery.trim()) return null;
    const categories = data.categories || [];
    const items = data.items || [];

    const catRank = new Map(categories.map((c, idx) => [c.id, idx]));
    const favoriteItems = items
      .filter((item) => item.isBestseller && item.isAvailable !== false)
      .sort((a, b) => (catRank.get(a.categoryId) ?? 99) - (catRank.get(b.categoryId) ?? 99))
      .slice(0, 12);

    const sections = categories
      .map((cat) => ({
        ...cat,
        items: items
          .filter((item) => item.categoryId === cat.id)
          .sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0))
      }))
      .filter((sec) => sec.items.length > 0);

    if (favoriteItems.length > 0) {
      return [
        {
          id: 'cat_most_favorites',
          name: "Most Favorites & Chef's Specials",
          items: favoriteItems
        },
        ...sections
      ];
    }

    return sections;
  }, [data.categories, data.items, activeCategory, searchQuery]);

  const handleSelectCategory = useCallback((catId) => {
    setActiveCategory(catId);
    if (menuContainerRef.current) {
      const offsetTop = menuContainerRef.current.offsetTop - 20;
      window.scrollTo({
        top: offsetTop > 0 ? offsetTop : 0,
        behavior: 'smooth'
      });
    }
  }, []);

  const getCategoryName = useCallback((catId) => {
    const found = (data.categories || []).find(c => c.id === catId);
    return found ? found.name : '';
  }, [data.categories]);

  const categoriesWithCounts = useMemo(() => {
    const items = data.items || [];
    return (data.categories || []).map(cat => ({
      ...cat,
      count: items.filter(i => i.categoryId === cat.id).length
    }));
  }, [data.categories, data.items]);

  const handleCartButtonClick = () => {
    setShowCartModal(true);
  };

  return (
    <div
      className={`min-h-screen bg-[#F8F7F2] text-[#202923] flex flex-col font-sans selection:bg-[#173F35]/15 selection:text-[#173F35] ${
        totalCartItems > 0 ? 'pb-28' : ''
      }`}
    >
      {/* 1. Hero Showcase with Table Badge & Menu CTA */}
      <HeroSection
        settings={data.settings}
        onExploreClick={() => handleSelectCategory('ALL')}
      />

      <div ref={menuContainerRef} className="relative z-20">
        {/* Sticky Floating Navigation Bar */}
        <CategoryNav
          categories={categoriesWithCounts}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        {/* Search Bar & Pure Veg Info */}
        <SearchBarAndFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          totalResults={filteredItems.length}
        />

        {/* Menu Cards Display */}
        <main className="max-w-5xl mx-auto px-3 sm:px-6 py-4 w-full">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="p-3 rounded-2xl bg-white border border-[#E2E6E2] animate-pulse flex flex-col gap-2">
                  <div className="w-full aspect-square rounded-xl bg-[#F8F7F2]" />
                  <div className="h-4 bg-[#F8F7F2] rounded w-3/4" />
                  <div className="h-4 bg-[#F8F7F2] rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="my-12 p-6 rounded-2xl bg-white border border-rose-200 text-center max-w-md mx-auto shadow-xs">
              <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
              <p className="text-[#202923] text-sm">{error}</p>
              <button
                onClick={fetchMenu}
                className="mt-4 px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 border border-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="my-16 text-center py-12 px-4 rounded-3xl bg-white border border-[#E2E6E2] shadow-xs animate-fade-in">
              <UtensilsCrossed className="w-12 h-12 text-[#173F35]/50 mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold text-[#102F28]">No dishes match your selection</h3>
              <p className="text-xs text-[#5A655E] mt-1">Try another category or clear your search terms.</p>
              <button
                onClick={() => {
                  setActiveCategory('ALL');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-full bg-[#173F35] hover:bg-[#102F28] text-white text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs"
              >
                View Full Menu
              </button>
            </div>
          ) : categorySections ? (
            <div className="space-y-10 animate-fade-in">
              {categorySections.map((sec) => (
                <section key={sec.id} className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-base sm:text-xl font-bold text-[#102F28] tracking-tight flex items-center gap-2 min-w-0">
                        <Sparkles className="w-4 h-4 text-[#173F35] flex-shrink-0" />
                        <span className="truncate">{sec.name}</span>
                      </h2>
                      <span className="flex-shrink-0 text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-[#E2E6E2] text-[#5A655E] font-bold font-mono shadow-2xs">
                        {sec.items.length} {sec.items.length === 1 ? 'dish' : 'dishes'}
                      </span>
                    </div>
                    <div className="h-0.5 bg-gradient-to-r from-[#173F35]/25 via-[#8FA99A]/20 to-transparent w-full" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
                    {sec.items.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        item={item}
                        currencySymbol={currencySymbol}
                        quantity={cart[item.id] || 0}
                        onUpdateQuantity={handleUpdateQuantity}
                        onItemClick={setSelectedItem}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              {activeCategory !== 'ALL' && !searchQuery.trim() && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-base sm:text-xl font-bold text-[#102F28] tracking-tight flex items-center gap-2 min-w-0">
                      <Sparkles className="w-4 h-4 text-[#173F35] flex-shrink-0" />
                      <span className="truncate">{getCategoryName(activeCategory)}</span>
                    </h2>
                    <span className="flex-shrink-0 text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-[#E2E6E2] text-[#5A655E] font-bold font-mono shadow-2xs">
                      {filteredItems.length} {filteredItems.length === 1 ? 'dish' : 'dishes'}
                    </span>
                  </div>
                  <div className="h-0.5 bg-gradient-to-r from-[#173F35]/25 via-[#8FA99A]/20 to-transparent w-full" />
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
                {filteredItems.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    currencySymbol={currencySymbol}
                    quantity={cart[item.id] || 0}
                    onUpdateQuantity={handleUpdateQuantity}
                    onItemClick={setSelectedItem}
                  />
                ))}
              </div>
            </div>
          )}
        </main>

        {/* 3. Google Review Loyalty Section */}
        <GoogleReviewSection
          googleReviewUrl={data.settings?.googleReviewUrl}
          hotelName={data.settings?.hotelName}
          settings={data.settings}
          totalDishes={(data.items || []).length}
          totalCategories={(data.categories || []).length}
        />

        {/* 4. Footer */}
        <Footer settings={data.settings} />
      </div>

      {/* Floating Bottom Show to Waiter Button */}
      {totalCartItems > 0 && !showCartModal && !showWaiterModal && (
        <div className="fixed bottom-4 inset-x-0 z-40 px-4 flex justify-center pointer-events-none animate-slide-up">
          <button
            type="button"
            onClick={handleCartButtonClick}
            className="pointer-events-auto w-full max-w-md flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-[#173F35] hover:bg-[#102F28] text-white border border-[#8FA99A]/30 shadow-[0_12px_36px_rgba(23,63,53,0.38)] ring-4 ring-[#173F35]/15 cursor-pointer active:scale-95 transition-all"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-sm sm:text-base tracking-wide">
              <ShoppingCart className="w-5 h-5 flex-shrink-0 text-[#8FA99A]" />
              <span>
                Show to Waiter ({totalCartItems} {totalCartItems === 1 ? 'Item' : 'Items'})
              </span>
            </span>
            <span className="inline-flex items-center gap-2 font-mono font-black text-sm sm:text-base tabular-nums border-l border-white/20 pl-3">
              {currencySymbol}{totalCartPrice}
            </span>
          </button>
        </div>
      )}

      {/* Dish Detail Modal */}
      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          categoryName={getCategoryName(selectedItem.categoryId)}
          currencySymbol={currencySymbol}
          quantity={cart[selectedItem.id] || 0}
          onUpdateQuantity={handleUpdateQuantity}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {/* Selection Cart Modal */}
      {showCartModal && (
        <CartModal
          cartItems={cartItems}
          totalItems={totalCartItems}
          totalPrice={totalCartPrice}
          currencySymbol={currencySymbol}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onClose={() => setShowCartModal(false)}
          onShowToWaiter={() => {
            setShowCartModal(false);
            setShowWaiterModal(true);
          }}
        />
      )}

      {/* Show to Waiter Full-Screen Digital Selection Slip */}
      {showWaiterModal && (
        <WaiterOrderModal
          cartItems={cartItems}
          totalItems={totalCartItems}
          totalPrice={totalCartPrice}
          currencySymbol={currencySymbol}
          settings={data.settings}
          onBackToCart={() => {
            setShowWaiterModal(false);
            setShowCartModal(true);
          }}
        />
      )}
    </div>
  );
}
