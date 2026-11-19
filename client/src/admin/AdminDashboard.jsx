import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import defaultMenuData from '../data/defaultMenu.json';
import CategoryManager from './CategoryManager';
import ItemModal from './ItemModal';
import TableManager from './TableManager';
import FloorLiveDashboard from './FloorLiveDashboard';
import StaffManager from './StaffManager';
import InvoiceManager from './InvoiceManager';

import {
  Utensils,
  Layers,
  LogOut,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Download,
  AlertCircle,
  Building2,
  QrCode,
  Users,
  Receipt
} from 'lucide-react';

export default function AdminDashboard({ onLogout, onViewCustomerMenu }) {
  const [data, setData] = useState(() => defaultMenuData || { settings: null, categories: [], items: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Tabs: 'floor' | 'tables' | 'staff' | 'dishes' | 'categories'
  const [activeTab, setActiveTab] = useState('floor');

  // Search & filter for dishes tab
  const [dishSearch, setDishSearch] = useState('');
  const [dishCatFilter, setDishCatFilter] = useState('ALL');

  // Modal state
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchMenuData = async () => {
    try {
      const res = await api.getMenu();
      if (res && Array.isArray(res.items) && res.items.length > 0) {
        setData(res);
      }
    } catch (err) {
      console.info("Using embedded menu catalog in AdminDashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuData();

    // Real-time Cloud Sync
    const unsubscribe = api.subscribeMenu((updatedMenu) => {
      if (updatedMenu && Array.isArray(updatedMenu.items) && updatedMenu.items.length > 0) {
        setData(updatedMenu);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setItemModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setItemModalOpen(true);
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name}" from the menu?`)) {
      return;
    }

    try {
      await api.deleteItem(item.id);
      setData(prev => ({
        ...prev,
        items: (prev.items || []).filter(i => i.id !== item.id)
      }));
    } catch (err) {
      alert(`Failed to delete item: ${err.message}`);
    }
  };

  const handleItemSaved = (savedItem) => {
    setData(prev => {
      const currentItems = prev.items || [];
      const exists = currentItems.some(i => i.id === savedItem.id);
      const newItems = exists
        ? currentItems.map(i => i.id === savedItem.id ? savedItem : i)
        : [savedItem, ...currentItems];
      return { ...prev, items: newItems };
    });
  };

  // Filtered dishes for the 'dishes' tab
  const filteredDishes = (data.items || []).filter(item => {
    const matchesCat = dishCatFilter === 'ALL' || item.categoryId === dishCatFilter;
    const matchesSearch = !dishSearch.trim() || 
      item.name.toLowerCase().includes(dishSearch.toLowerCase().trim());
    return matchesCat && matchesSearch;
  });

  const getCategoryName = (id) => {
    const c = (data.categories || []).find(cat => cat.id === id);
    return c ? c.name : 'Unknown';
  };

  const navItems = [
    { id: 'floor', label: 'Live Floor Map', icon: Building2 },
    { id: 'invoices', label: 'Invoices & Bills', icon: Receipt },
    { id: 'tables', label: 'Tables & QRs', icon: QrCode },
    { id: 'staff', label: 'Staff PINs', icon: Users },
    { id: 'dishes', label: 'Dishes & Photos', icon: Utensils },
    { id: 'categories', label: 'Categories', icon: Layers },
  ];

  return (
    <div className="min-h-screen bg-[#08090d] text-zinc-100 flex flex-col pb-20 md:pb-8 selection:bg-amber-500/30">
      {/* 1. Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0a0b10]/95 backdrop-blur-md px-4 sm:px-6 py-3 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold text-xs sm:text-sm">
            DD
          </div>
          <div>
            <h1 className="font-serif text-sm sm:text-base font-bold text-zinc-100 flex items-center gap-2">
              <span>Dining Delight Admin</span>
            </h1>
            <p className="text-[10px] text-zinc-400">
              Tables, Live Floor, KDS & Menu Controls
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Terminal Links */}
          <a
            href="/waiter"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2F5BFF]/20 hover:bg-[#2F5BFF]/30 text-[#2F5BFF] hover:text-white border border-[#2F5BFF]/40 text-xs font-bold transition-colors cursor-pointer"
          >
            <span>/waiter</span>
          </a>

          <a
            href="/kitchen"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 hover:text-white border border-amber-500/40 text-xs font-bold transition-colors cursor-pointer"
          >
            <span>/kitchen</span>
          </a>

          {/* Download JSON Menu Backup */}
          <button
            onClick={() => api.downloadOfflineJson()}
            title="Download Updated Menu (JSON)"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 text-xs font-medium border border-zinc-700 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Download Menu</span>
          </button>

          {/* View Customer Menu Button */}
          <button
            onClick={onViewCustomerMenu}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 text-xs font-medium border border-zinc-700 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">View Menu</span>
          </button>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-xs font-medium border border-rose-800/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full flex-1">
        {/* Desktop Tab Switcher */}
        <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-3 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB: LIVE FLOOR MAP */}
        {activeTab === 'floor' && (
          <FloorLiveDashboard />
        )}

        {/* TAB: INVOICES & POS BILLING */}
        {activeTab === 'invoices' && (
          <InvoiceManager />
        )}

        {/* TAB: TABLES & QR */}
        {activeTab === 'tables' && (
          <TableManager />
        )}

        {/* TAB: STAFF ROLES & PINS */}
        {activeTab === 'staff' && (
          <StaffManager />
        )}

        {/* TAB: DISHES & PHOTOS */}
        {activeTab === 'dishes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-zinc-100 flex items-center gap-2">
                  <Utensils className="w-6 h-6 text-amber-400" />
                  <span>Menu Dishes ({data.items?.length || 0})</span>
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  Manage food items, upload real dish photos, and set availability.
                </p>
              </div>

              <button
                onClick={handleOpenAddModal}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs sm:text-sm shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer active:scale-95 transition-all self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Add New Dish</span>
              </button>
            </div>

            {/* Search & Category Filter Controls */}
            <div className="p-3 sm:p-4 rounded-2xl bg-[#0c0d12] border border-zinc-800 flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dishSearch}
                  onChange={(e) => setDishSearch(e.target.value)}
                  placeholder="Search dishes by name..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <select
                value={dishCatFilter}
                onChange={(e) => setDishCatFilter(e.target.value)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-amber-400"
              >
                <option value="ALL">All Categories</option>
                {(data.categories || []).map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Dishes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredDishes.map((item) => (
                <div
                  key={item.id}
                  className="p-3 sm:p-4 rounded-2xl bg-[#0c0d12] border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="text-zinc-600 flex flex-col items-center gap-1">
                          <Utensils className="w-6 h-6" />
                          <span className="text-[10px]">No Photo</span>
                        </div>
                      )}

                      {!item.isAvailable && (
                        <span className="absolute inset-0 bg-black/75 flex items-center justify-center text-xs font-bold text-rose-300 uppercase tracking-wider">
                          Sold Out
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] text-zinc-400">
                        <span className="truncate max-w-[150px]">{getCategoryName(item.categoryId)}</span>
                        {item.isBestseller && (
                          <span className="text-amber-400 font-bold">Chef's Special</span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-zinc-100 mt-0.5 line-clamp-1">{item.name}</h3>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                    <span className="font-serif text-base font-bold text-amber-400">
                      ₹{item.price}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditModal(item)}
                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                        title="Edit Dish & Photo"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteItem(item)}
                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-rose-950 text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete Dish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {activeTab === 'categories' && (
          <CategoryManager
            categories={data.categories}
            items={data.items}
            onCategoriesUpdated={(newCats) => setData(prev => ({ ...prev, categories: newCats }))}
          />
        )}
      </div>

      {/* Item Modal (Add / Edit) */}
      {itemModalOpen && (
        <ItemModal
          item={editingItem}
          categories={data.categories}
          onClose={() => setItemModalOpen(false)}
          onSave={handleItemSaved}
        />
      )}

      {/* Mobile Bottom Quick Switcher */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090a0f]/95 backdrop-blur-xl border-t border-zinc-800 px-2 py-2 flex items-center justify-around text-[10px]">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl font-semibold cursor-pointer transition-colors ${
                activeTab === item.id ? 'text-amber-400 font-bold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
