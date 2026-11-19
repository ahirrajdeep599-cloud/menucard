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
import TableVerificationModal from '../components/TableVerificationModal';
import TableCartDrawer from '../components/TableCartDrawer';
import OrderTrackingSheet from '../components/OrderTrackingSheet';
import IsometricStorySection from '../components/IsometricStorySection';
import { api } from '../utils/api';
import defaultMenuData from '../data/defaultMenu.json';
import { 
  getLocalTableToken, 
  subscribeOrders,
  subscribeSessions
} from '../utils/tableOrderingService';
import { 
  Sparkles, 
  UtensilsCrossed, 
  AlertCircle, 
  RefreshCw, 
  ShoppingCart,
  Lock,
  CheckCircle,
  Clock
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

export default function CustomerMenuView({ onNavigateAdmin, tableNumber = null }) {
  const [data, setData] = useState(defaultMenuData || { settings: null, categories: [], items: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  const [cart, setCart] = useState(loadInitialCart);
  const [cartNotes, setCartNotes] = useState({});
  const [showCartModal, setShowCartModal] = useState(false);
  const [showWaiterModal, setShowWaiterModal] = useState(false);

  // Table Ordering Verification States
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [showTableCartDrawer, setShowTableCartDrawer] = useState(false);
  const [isVerifiedTable, setIsVerifiedTable] = useState(false);
  const [tableOrders, setTableOrders] = useState([]);

  const menuContainerRef = useRef(null);
  const currencySymbol = data.settings?.currencySymbol || '₹';

  // Check verified status for table
  useEffect(() => {
    if (!tableNumber) {
      setIsVerifiedTable(false);
      return;
    }

    const checkToken = () => {
      const token = getLocalTableToken(tableNumber);
      setIsVerifiedTable(Boolean(token));
    };
    checkToken();

    // Listen to sessions to auto-lock if bill paid / code expired
    const unsubSessions = subscribeSessions((sessions) => {
      const sess = sessions[tableNumber];
      if (sess && sess.status === 'expired') {
        setIsVerifiedTable(false);
      }
    });

    // Listen to live table orders
    const unsubOrders = subscribeOrders((allOrders) => {
      const forThisTable = allOrders.filter(o => String(o.tableId) === String(tableNumber));
      setTableOrders(forThisTable);
    });

    return () => {
      if (typeof unsubSessions === 'function') unsubSessions();
      if (typeof unsubOrders === 'function') unsubOrders();
    };
  }, [tableNumber]);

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

  const handleUpdateNotes = useCallback((itemId, text) => {
    setCartNotes((prev) => ({ ...prev, [itemId]: text }));
  }, []);

  const handleRemoveItem = useCallback((itemId) => {
    setCart((prev) => {
      if (!(itemId in prev)) return prev;
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }, []);

  const handleClearCart = useCallback(() => {
    setCart({});
    setCartNotes({});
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
      resolved.push({ item, quantity: qty, notes: cartNotes[itemId] || '' });
      count += qty;
      total += numericPrice * qty;
    }

    return {
      cartItems: resolved,
      totalCartItems: count,
      totalCartPrice: total
    };
  }, [cart, cartNotes, data.items]);

  // Filter items
  const filteredItems = useMemo(() => {
    let items = data.items || [];
    if (activeCategory !== 'ALL') {
      items = items.filter(i => i.categoryId === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter(i => (i.name && i.name.toLowerCase().includes(q)));
    }
    return items;
  }, [data.items, activeCategory, searchQuery]);

  // Group items by category
  const categorySections = useMemo(() => {
    if (activeCategory !== 'ALL' || searchQuery.trim()) return null;
    const categories = data.categories || [];
    const items = data.items || [];
    return categories
      .map((cat) => ({
        ...cat,
        items: items.filter((item) => item.categoryId === cat.id)
      }))
      .filter((sec) => sec.items.length > 0);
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

  // Handle Cart Button click depending on whether table verified or general customer
  const handleCartButtonClick = () => {
    if (tableNumber) {
      if (isVerifiedTable) {
        setShowTableCartDrawer(true);
      } else {
        setShowVerificationModal(true);
      }
    } else {
      setShowCartModal(true);
    }
  };

  return (
    <div
      className={`min-h-screen bg-[#0B0E17] text-[#FFF1D0] flex flex-col selection:bg-[#2F5BFF]/30 selection:text-white ${
        totalCartItems > 0 ? 'pb-24' : ''
      }`}
    >
      {/* 1. Hero Showcase with Table Badge & Verification CTA */}
      <HeroSection
        settings={data.settings}
        tableNumber={tableNumber}
        isVerifiedTable={isVerifiedTable}
        onRequestOrder={() => setShowVerificationModal(true)}
        onExploreClick={() => handleSelectCategory('ALL')}
      />

      <div ref={menuContainerRef} className="relative z-20 -mt-4">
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

        {/* Live Table Order Tracking Status if Table has active orders */}
        {tableNumber && tableOrders.length > 0 && (
          <div className="max-w-5xl mx-auto px-3 sm:px-6 w-full">
            <OrderTrackingSheet
              tableNumber={tableNumber}
              orders={tableOrders}
              onAddMoreDishes={() => handleSelectCategory('ALL')}
            />
          </div>
        )}

        {/* 5-Step Isometric Story Section explaining verified table ordering */}
        {tableNumber && (
          <IsometricStorySection />
        )}

        {/* Menu Cards Display */}
        <main className="max-w-5xl mx-auto px-3 sm:px-6 py-4 w-full">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="p-3 rounded-2xl glass-panel animate-pulse flex flex-col gap-2">
                  <div className="w-full aspect-square rounded-xl bg-[#1e1e22]" />
                  <div className="h-4 bg-[#1e1e22] rounded w-3/4" />
                  <div className="h-4 bg-[#1e1e22] rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="my-12 p-6 rounded-2xl glass-panel border border-rose-500/30 text-center max-w-md mx-auto">
              <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-2" />
              <p className="text-[#FFF1D0] text-sm">{error}</p>
              <button
                onClick={fetchMenu}
                className="mt-4 px-4 py-2 rounded-xl bg-rose-600/30 text-rose-300 text-xs font-semibold hover:bg-rose-600/40 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="my-16 text-center py-12 px-4 rounded-3xl glass-panel border border-[#232A3D] animate-fade-in">
              <UtensilsCrossed className="w-12 h-12 text-[#2F5BFF]/60 mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold text-white">No dishes match your selection</h3>
              <p className="text-xs text-zinc-400 mt-1">Try another category or clear your search terms.</p>
              <button
                onClick={() => {
                  setActiveCategory('ALL');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#2F5BFF]/20 text-[#2F5BFF] text-xs font-bold hover:bg-[#2F5BFF]/30 border border-[#2F5BFF]/40 transition-all cursor-pointer active:scale-95"
              >
                View Full Menu
              </button>
            </div>
          ) : categorySections ? (
            <div className="space-y-11 animate-fade-in">
              {categorySections.map((sec) => (
                <section key={sec.id} className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-base sm:text-xl font-bold text-white tracking-wide flex items-center gap-2 min-w-0">
                        <Sparkles className="w-4 h-4 text-[#2F5BFF] flex-shrink-0" />
                        <span className="truncate">{sec.name}</span>
                      </h2>
                      <span className="flex-shrink-0 text-[11px] px-2.5 py-0.5 rounded-full bg-[#131826] border border-[#232A3D] text-zinc-300 font-semibold">
                        {sec.items.length} {sec.items.length === 1 ? 'dish' : 'dishes'}
                      </span>
                    </div>
                    <div className="h-px bg-gradient-to-r from-[#2F5BFF]/60 via-[#232A3D] to-transparent w-full" />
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
                    <h2 className="font-serif text-base sm:text-xl font-bold text-white tracking-wide flex items-center gap-2 min-w-0">
                      <Sparkles className="w-4 h-4 text-[#2F5BFF] flex-shrink-0" />
                      <span className="truncate">{getCategoryName(activeCategory)}</span>
                    </h2>
                    <span className="flex-shrink-0 text-[11px] px-2.5 py-0.5 rounded-full bg-[#131826] border border-[#232A3D] text-zinc-300 font-semibold">
                      {filteredItems.length} {filteredItems.length === 1 ? 'dish' : 'dishes'}
                    </span>
                  </div>
                  <div className="h-px bg-gradient-to-r from-[#2F5BFF]/60 via-[#232A3D] to-transparent w-full" />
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

      {/* Floating Bottom View Cart Button */}
      {totalCartItems > 0 && !showCartModal && !showWaiterModal && !showTableCartDrawer && (
        <div className="fixed bottom-4 inset-x-0 z-40 px-4 flex justify-center pointer-events-none animate-slide-up">
          <button
            type="button"
            onClick={handleCartButtonClick}
            className="pointer-events-auto w-full max-w-md flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#2F5BFF] via-[#3B82F6] to-[#1D4ED8] text-white shadow-[0_14px_38px_rgba(0,0,0,0.85),0_0_24px_rgba(47,91,255,0.4)] border border-white/20 cursor-pointer active:scale-95 transition-transform"
          >
            <span className="inline-flex items-center gap-2.5 font-extrabold text-sm sm:text-base tracking-wide">
              <ShoppingCart className="w-5 h-5 stroke-[2.4] flex-shrink-0" />
              <span>
                {tableNumber ? `Table ${tableNumber} Order` : 'View Cart'} ({totalCartItems} {totalCartItems === 1 ? 'Item' : 'Items'})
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

      {/* Table Verification Modal (Order Here Flow) */}
      {tableNumber && (
        <TableVerificationModal
          tableNumber={tableNumber}
          isOpen={showVerificationModal}
          onClose={() => setShowVerificationModal(false)}
          onVerified={() => {
            setIsVerifiedTable(true);
            setShowVerificationModal(false);
            if (totalCartItems > 0) {
              setShowTableCartDrawer(true);
            }
          }}
        />
      )}

      {/* Verified Table Cart Drawer with Kitchen Submission */}
      {tableNumber && (
        <TableCartDrawer
          isOpen={showTableCartDrawer}
          onClose={() => setShowTableCartDrawer(false)}
          tableNumber={tableNumber}
          cartItems={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onUpdateNotes={handleUpdateNotes}
          onClearCart={handleClearCart}
          onOrderPlaced={(newOrder) => {
            setTableOrders(prev => [newOrder, ...prev]);
          }}
          menuItems={data.items || []}
        />
      )}

      {/* General Show-to-Waiter Cart Drawer (when not on a specific table) */}
      {!tableNumber && showCartModal && (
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

      {/* Full-Screen Show-to-Waiter Digital Slip */}
      {!tableNumber && showWaiterModal && (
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
