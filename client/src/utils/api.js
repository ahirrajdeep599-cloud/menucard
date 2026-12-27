import defaultMenuData from '../data/defaultMenu.json';
import { getFirebaseMenu, saveFirebaseMenu, subscribeToMenu } from './firebase';
import {
  authenticateAdmin,
  verifyAdminSession,
  clearAdminSession,
  updateAdminPassword,
  sanitizeText,
  sanitizeDeepObject,
  validateDishPayload
} from './security';

const API_BASE = '/api';
const STORAGE_KEY = 'dd_custom_menu';

// In-memory CSRF token
let inMemoryCsrfToken = null;

export function setCsrfToken(token) {
  inMemoryCsrfToken = token;
}

export function getCsrfToken() {
  return inMemoryCsrfToken;
}

// Low-level fetch wrapper
async function request(endpoint, options = {}) {
  const headers = { ...options.headers };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (inMemoryCsrfToken) {
    headers['X-CSRF-Token'] = inMemoryCsrfToken;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('API server is not responding with JSON');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

// -------------------------------------------------------------------
// Unified Data Layer: Firestore Cloud Sync (Real-time on all devices)
// -------------------------------------------------------------------
export const api = {
  // Public Menu (Pulls from Firebase Firestore)
  getMenu: async () => {
    try {
      const data = await getFirebaseMenu();
      if (data && Array.isArray(data.items) && data.items.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn("Firestore error:", err);
    }
    return defaultMenuData;
  },

  // Real-time listener subscription
  subscribeMenu: (onUpdate) => {
    return subscribeToMenu(onUpdate);
  },

  // Auth (Hardened SHA-256 + Rate Limit Lockout + Expiring Session)
  login: async (identifier, password) => {
    return authenticateAdmin(identifier, password);
  },

  verifyToken: async () => {
    const isValid = await verifyAdminSession();
    if (isValid) {
      return { authenticated: true };
    }
    throw new Error('Unauthorized');
  },

  logout: async () => {
    clearAdminSession();
  },

  changePassword: async (currentPassword, newPassword) => {
    return updateAdminPassword(currentPassword, newPassword);
  },

  // Categories (Firebase Firestore Live Sync)
  getCategories: async () => {
    const menu = await api.getMenu();
    return menu.categories || [];
  },

  createCategory: async (name) => {
    const cleanName = sanitizeText(name, 80);
    if (!cleanName || cleanName.length < 2) {
      throw new Error('Category name must be at least 2 characters.');
    }
    const menu = await api.getMenu();
    const newCat = {
      id: 'cat-' + Date.now(),
      name: cleanName,
      order: (menu.categories || []).length + 1
    };
    menu.categories = [...(menu.categories || []), newCat];
    await saveFirebaseMenu(menu);
    return newCat;
  },

  updateCategory: async (id, data) => {
    const menu = await api.getMenu();
    const cleanData = sanitizeDeepObject(data);
    menu.categories = (menu.categories || []).map(c => c.id === id ? { ...c, ...cleanData } : c);
    await saveFirebaseMenu(menu);
    return { ...cleanData, id };
  },

  deleteCategory: async (id) => {
    const menu = await api.getMenu();
    menu.categories = (menu.categories || []).filter(c => c.id !== id);
    menu.items = (menu.items || []).filter(i => i.categoryId !== id);
    await saveFirebaseMenu(menu);
    return { success: true, id };
  },

  reorderCategories: async (orderList) => {
    const menu = await api.getMenu();
    const orderMap = new Map((orderList || []).map(item => [item.id, item.order]));
    menu.categories = (menu.categories || []).map(cat => ({
      ...cat,
      order: orderMap.has(cat.id) ? orderMap.get(cat.id) : (cat.order || 0)
    })).sort((a, b) => (a.order || 0) - (b.order || 0));
    await saveFirebaseMenu(menu);
    return menu.categories;
  },

  // Items (Firebase Firestore Live Sync)
  getItems: async () => {
    const menu = await api.getMenu();
    return menu.items || [];
  },

  createItem: async (item) => {
    const validated = validateDishPayload(item);
    const menu = await api.getMenu();
    const newItem = {
      id: 'item-' + Date.now(),
      ...validated
    };
    menu.items = [newItem, ...(menu.items || [])];
    await saveFirebaseMenu(menu);
    return newItem;
  },

  updateItem: async (id, item) => {
    const validated = validateDishPayload(item);
    const menu = await api.getMenu();
    const updated = {
      ...validated,
      id
    };
    menu.items = (menu.items || []).map(i => i.id === id ? { ...i, ...updated } : i);
    await saveFirebaseMenu(menu);
    return updated;
  },

  updatePrice: async (id, price) => {
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0 || numericPrice > 100000) {
      throw new Error('Invalid price value.');
    }
    const menu = await api.getMenu();
    menu.items = (menu.items || []).map(i => i.id === id ? { ...i, price: Math.round(numericPrice) } : i);
    await saveFirebaseMenu(menu);
    return { id, price: Math.round(numericPrice) };
  },

  updateAvailability: async (id, isAvailable) => {
    const menu = await api.getMenu();
    menu.items = (menu.items || []).map(i => i.id === id ? { ...i, isAvailable } : i);
    await saveFirebaseMenu(menu);
    return { id, isAvailable };
  },

  deleteItem: async (id) => {
    const menu = await api.getMenu();
    menu.items = (menu.items || []).filter(i => i.id !== id);
    await saveFirebaseMenu(menu);
    return { success: true, id };
  },

  // Image Upload (enforces strict raster MIME + 5 MB size check)
  uploadImage: async (file) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!file || !allowed.includes(file.type)) {
      throw new Error('Only JPG, PNG, and WebP images are allowed.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image exceeds 5 MB limit.');
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.onload = () => resolve({ url: reader.result, filename: file.name });
      reader.readAsDataURL(file);
    });
  },

  // Settings
  getSettings: async () => {
    const menu = await api.getMenu();
    return menu.settings || defaultMenuData.settings;
  },

  updateSettings: async (settings) => {
    const menu = await api.getMenu();
    const cleanSettings = sanitizeDeepObject(settings);
    menu.settings = { ...menu.settings, ...cleanSettings };
    await saveFirebaseMenu(menu);
    return menu.settings;
  },

  downloadOfflineJson: async () => {
    const menu = await api.getMenu();
    const blob = new Blob([JSON.stringify(menu, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `olivea-cafe-menu-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
