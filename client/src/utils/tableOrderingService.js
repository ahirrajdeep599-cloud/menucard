import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  serverTimestamp 
} from "firebase/firestore";
import { db } from "./firebase";

// Document references and collections
export const TABLES_DOC_REF = doc(db, "restaurant", "dining_delight_tables");
export const SESSIONS_DOC_REF = doc(db, "restaurant", "dining_delight_sessions");
export const ORDERS_DOC_REF = doc(db, "restaurant", "dining_delight_orders");
export const STAFF_DOC_REF = doc(db, "restaurant", "dining_delight_staff");

// Fallback in-memory/localStorage stores when offline or local testing
const LOCAL_TABLES_KEY = "dd_local_tables";
const LOCAL_SESSIONS_KEY = "dd_local_sessions";
const LOCAL_ORDERS_KEY = "dd_local_orders";
const LOCAL_STAFF_KEY = "dd_local_staff";

// Simple SHA-256 in browser using SubtleCrypto
export async function sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// Generate a random 4-digit verification code (1000-9999)
export function generate4DigitCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// Device ID Generator & Persistent Store
export function getDeviceId() {
  if (typeof window === "undefined") return "server-dev-id";
  let devId = localStorage.getItem("dd_device_id");
  if (!devId) {
    devId = "dev_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now().toString(36);
    localStorage.setItem("dd_device_id", devId);
  }
  return devId;
}

// =====================================================================
// 1. TABLES MANAGEMENT
// =====================================================================
const DEFAULT_TABLES = [
  { id: "1", number: 1, name: "Table 1", capacity: 4, qrUrl: "/t/1", active: true },
  { id: "2", number: 2, name: "Table 2", capacity: 4, qrUrl: "/t/2", active: true },
  { id: "3", number: 3, name: "Table 3", capacity: 2, qrUrl: "/t/3", active: true },
  { id: "4", number: 4, name: "Table 4", capacity: 6, qrUrl: "/t/4", active: true },
  { id: "5", number: 5, name: "Table 5", capacity: 4, qrUrl: "/t/5", active: true },
  { id: "6", number: 6, name: "Table 6", capacity: 4, qrUrl: "/t/6", active: true },
  { id: "7", number: 7, name: "Table 7", capacity: 8, qrUrl: "/t/7", active: true },
  { id: "8", number: 8, name: "Table 8", capacity: 2, qrUrl: "/t/8", active: true }
];

export async function getTables() {
  try {
    const snap = await getDoc(TABLES_DOC_REF);
    if (snap.exists() && Array.isArray(snap.data().tables)) {
      return snap.data().tables;
    }
    await setDoc(TABLES_DOC_REF, { tables: DEFAULT_TABLES, updatedAt: new Date().toISOString() });
    return DEFAULT_TABLES;
  } catch (err) {
    const local = localStorage.getItem(LOCAL_TABLES_KEY);
    return local ? JSON.parse(local) : DEFAULT_TABLES;
  }
}

export async function saveTables(tables) {
  try {
    await setDoc(TABLES_DOC_REF, { tables, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.warn("Using local storage for tables:", err);
  }
  localStorage.setItem(LOCAL_TABLES_KEY, JSON.stringify(tables));
  return tables;
}

export function subscribeTables(onUpdate) {
  try {
    return onSnapshot(TABLES_DOC_REF, (snap) => {
      if (snap.exists() && Array.isArray(snap.data().tables)) {
        onUpdate(snap.data().tables);
      }
    }, (err) => {
      console.warn("Table snapshot fallback to local:", err);
      const local = localStorage.getItem(LOCAL_TABLES_KEY);
      if (local) onUpdate(JSON.parse(local));
    });
  } catch {
    const local = localStorage.getItem(LOCAL_TABLES_KEY);
    if (local) onUpdate(JSON.parse(local));
    return () => {};
  }
}

// =====================================================================
// 2. LIVE TABLE SESSIONS & 4-DIGIT VERIFICATION
// =====================================================================
/**
 * Session Schema:
 * {
 *   [tableId]: {
 *     tableId: "5",
 *     deviceId: "dev_xxx",
 *     status: "requested" | "code_generated" | "active" | "expired",
 *     codeHash: "sha256(1234)",
 *     plainCode: "1234", // available for 60s for waiter display only
 *     codeExpiresAt: timestamp,
 *     sessionToken: "token_xxx",
 *     sessionExpiresAt: timestamp,
 *     wrongAttempts: 0,
 *     blockedUntil: null,
 *     requestedAt: ISO,
 *     acceptedAt: ISO,
 *     billPaidAt: ISO
 *   }
 * }
 */
export async function getTableSessions() {
  try {
    const snap = await getDoc(SESSIONS_DOC_REF);
    if (snap.exists() && snap.data().sessions) {
      return snap.data().sessions;
    }
    return {};
  } catch {
    const local = localStorage.getItem(LOCAL_SESSIONS_KEY);
    return local ? JSON.parse(local) : {};
  }
}

export function subscribeSessions(onUpdate) {
  try {
    return onSnapshot(SESSIONS_DOC_REF, (snap) => {
      if (snap.exists() && snap.data().sessions) {
        onUpdate(snap.data().sessions);
      } else {
        onUpdate({});
      }
    }, (err) => {
      console.warn("Session snapshot fallback to local:", err);
      const local = localStorage.getItem(LOCAL_SESSIONS_KEY);
      onUpdate(local ? JSON.parse(local) : {});
    });
  } catch {
    const local = localStorage.getItem(LOCAL_SESSIONS_KEY);
    onUpdate(local ? JSON.parse(local) : {});
    return () => {};
  }
}

export async function requestTableSession(tableId) {
  const deviceId = getDeviceId();
  const sessions = await getTableSessions();
  const current = sessions[tableId] || {};

  // Check if this device is locked out due to >= 3 wrong attempts
  const now = Date.now();
  if (current.blockedDeviceId === deviceId && current.blockedUntil && current.blockedUntil > now) {
    const remainingMins = Math.ceil((current.blockedUntil - now) / 60000);
    throw new Error(`Device locked out due to 3 failed attempts. Retry in ${remainingMins} minute(s).`);
  }

  // If already active with valid session token for this device, keep active
  if (current.status === "active" && current.deviceId === deviceId && current.sessionExpiresAt > now) {
    return current;
  }

  const updatedSession = {
    ...current,
    tableId,
    deviceId,
    status: "requested",
    requestedAt: now,
    timeoutAt: now + 120000, // 2-minute request timeout
    wrongAttempts: 0
  };

  sessions[tableId] = updatedSession;
  try {
    await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.warn("Falling back to local sessions:", err);
  }
  localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  return updatedSession;
}

export async function cancelTableRequest(tableId) {
  const sessions = await getTableSessions();
  if (sessions[tableId]) {
    sessions[tableId] = {
      ...sessions[tableId],
      status: "free",
      canceledAt: Date.now()
    };
    try {
      await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
    } catch {
      // ignore
    }
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  }
}

export async function waiterAcceptSession(tableId) {
  const sessions = await getTableSessions();
  const current = sessions[tableId];
  if (!current) throw new Error("No session found for this table");

  const plainCode = generate4DigitCode();
  const codeHash = await sha256(plainCode);
  const now = Date.now();

  sessions[tableId] = {
    ...current,
    status: "code_generated",
    plainCode, // Waiter screen displays this for 60s
    codeHash,
    codeGeneratedAt: now,
    codeExpiresAt: now + 60000, // 60-second validity for entering code
    wrongAttempts: 0,
    acceptedAt: now
  };

  try {
    await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.warn("Sessions write local fallback:", err);
  }
  localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  return sessions[tableId];
}

export async function waiterDenySession(tableId) {
  const sessions = await getTableSessions();
  if (sessions[tableId]) {
    sessions[tableId] = {
      tableId,
      status: "free",
      deniedAt: Date.now()
    };
    try {
      await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
    } catch {
      // ignore
    }
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  }
}

export async function verifyTableCode(tableId, enteredCode) {
  const deviceId = getDeviceId();
  const sessions = await getTableSessions();
  const session = sessions[tableId];

  if (!session) {
    throw new Error("No active request found for this table. Please tap 'Order here' first.");
  }

  const now = Date.now();

  // Check device lockout
  if (session.blockedDeviceId === deviceId && session.blockedUntil && session.blockedUntil > now) {
    const mins = Math.ceil((session.blockedUntil - now) / 60000);
    throw new Error(`Device blocked for ${mins} more minutes.`);
  }

  // Security check 1: Device bound session
  if (session.deviceId !== deviceId) {
    throw new Error("This table was requested from another device. Please tap 'Order here' on your device.");
  }

  const enteredHash = await sha256(enteredCode.trim());

  if (session.codeHash !== enteredHash) {
    const newWrong = (session.wrongAttempts || 0) + 1;
    let blockedUntil = null;
    let isBlocked = false;

    // Security check 2: 3 wrong attempts triggers 15-minute device lockout
    if (newWrong >= 3) {
      blockedUntil = now + 15 * 60 * 1000; // 15 mins
      isBlocked = true;
    }

    sessions[tableId] = {
      ...session,
      wrongAttempts: newWrong,
      blockedDeviceId: isBlocked ? deviceId : null,
      blockedUntil,
      status: isBlocked ? "blocked" : session.status
    };

    try {
      await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
    } catch {}
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));

    if (isBlocked) {
      throw new Error("BLOCKED: Maximum 3 attempts exceeded. Device locked for 15 minutes. Please call waiter.");
    }
    throw new Error(`Invalid 4-digit code. ${3 - newWrong} attempt(s) remaining.`);
  }

  // Successful verification -> generate 3-hour device-bound session token
  const sessionToken = "tok_" + Math.random().toString(36).substring(2, 15) + "_" + Date.now();
  const sessionExpiresAt = now + 3 * 60 * 60 * 1000; // 3 hours

  sessions[tableId] = {
    ...session,
    status: "active",
    sessionToken,
    sessionExpiresAt,
    plainCode: null, // Wipe plain code
    wrongAttempts: 0,
    blockedUntil: null,
    verifiedAt: now
  };

  try {
    await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
  } catch {}
  localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));

  // Also record token locally on verified device
  localStorage.setItem(`dd_table_token_${tableId}`, JSON.stringify({
    token: sessionToken,
    expiresAt: sessionExpiresAt,
    tableId,
    deviceId
  }));

  return { success: true, sessionToken, sessionExpiresAt };
}

export function getLocalTableToken(tableId) {
  try {
    const raw = localStorage.getItem(`dd_table_token_${tableId}`);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data.expiresAt > Date.now()) {
      return data;
    }
    localStorage.removeItem(`dd_table_token_${tableId}`);
    return null;
  } catch {
    return null;
  }
}

// Security Check 3 & Mark Bill Paid Flow: Code expires immediately on Bill Paid
export async function markBillPaid(tableId) {
  const sessions = await getTableSessions();
  const current = sessions[tableId] || {};

  sessions[tableId] = {
    ...current,
    status: "expired",
    codeHash: null,
    plainCode: null,
    sessionToken: null,
    sessionExpiresAt: null,
    billPaidAt: Date.now()
  };

  try {
    await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
  } catch {}
  localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  localStorage.removeItem(`dd_table_token_${tableId}`);
  return sessions[tableId];
}

// Reset Table to Free state
export async function resetTableState(tableId) {
  const sessions = await getTableSessions();
  sessions[tableId] = {
    tableId,
    status: "free",
    resetAt: Date.now()
  };
  try {
    await setDoc(SESSIONS_DOC_REF, { sessions, updatedAt: new Date().toISOString() });
  } catch {}
  localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  return sessions[tableId];
}

// =====================================================================
// 3. ORDERS MANAGEMENT (Kitchen & Customer Tracking)
// =====================================================================
export async function getOrders() {
  try {
    const snap = await getDoc(ORDERS_DOC_REF);
    if (snap.exists() && Array.isArray(snap.data().orders)) {
      return snap.data().orders;
    }
    return [];
  } catch {
    const local = localStorage.getItem(LOCAL_ORDERS_KEY);
    return local ? JSON.parse(local) : [];
  }
}

export function subscribeOrders(onUpdate) {
  try {
    return onSnapshot(ORDERS_DOC_REF, (snap) => {
      if (snap.exists() && Array.isArray(snap.data().orders)) {
        onUpdate(snap.data().orders);
      } else {
        onUpdate([]);
      }
    }, (err) => {
      console.warn("Orders snapshot error fallback:", err);
      const local = localStorage.getItem(LOCAL_ORDERS_KEY);
      onUpdate(local ? JSON.parse(local) : []);
    });
  } catch {
    const local = localStorage.getItem(LOCAL_ORDERS_KEY);
    onUpdate(local ? JSON.parse(local) : []);
    return () => {};
  }
}

/**
 * Server-side price recalculation helper
 * Compares client item IDs with live menu items to prevent price tampering
 */
export function recalculateOrderPrices(items, menuItems) {
  const menuMap = new Map((menuItems || []).map(m => [m.id, m]));
  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const catalogItem = menuMap.get(item.id);
    if (!catalogItem) continue;
    const realPrice = Number(catalogItem.price) || 0;
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const lineTotal = realPrice * qty;
    subtotal += lineTotal;

    verifiedItems.push({
      id: catalogItem.id,
      name: catalogItem.name,
      price: realPrice,
      quantity: qty,
      notes: (item.notes || "").slice(0, 150),
      isChefSpecial: Boolean(catalogItem.isBestseller),
      categoryId: catalogItem.categoryId
    });
  }

  const gst = Math.round(subtotal * 0.05); // 5% restaurant GST
  const grandTotal = subtotal + gst;

  return { verifiedItems, subtotal, gst, grandTotal };
}

export async function createTableOrder({ tableId, items, paymentMethod = "counter", menuItems = [] }) {
  // Validate table session token
  const tokenData = getLocalTableToken(tableId);
  if (!tokenData) {
    throw new Error("No verified ordering session for this table. Please request table verification first.");
  }

  const { verifiedItems, subtotal, gst, grandTotal } = recalculateOrderPrices(items, menuItems);
  if (verifiedItems.length === 0) {
    throw new Error("Your cart is empty or dishes are invalid.");
  }

  const orders = await getOrders();
  // Auto order number starting #1001
  const nextNumber = 1001 + orders.length;
  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

  const newOrder = {
    id: orderId,
    orderNumber: `#${nextNumber}`,
    tableId: String(tableId),
    items: verifiedItems,
    subtotal,
    gst,
    total: grandTotal,
    paymentMethod: "counter", // Pay at counter
    paymentStatus: "pending",
    status: "NEW", // NEW -> COOKING -> READY -> SERVED
    createdAt: Date.now(),
    updatedAt: Date.now(),
    deviceId: getDeviceId()
  };

  const updatedOrders = [newOrder, ...orders];
  try {
    await setDoc(ORDERS_DOC_REF, { orders: updatedOrders, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.warn("Falling back to local order store:", err);
  }
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updatedOrders));

  return newOrder;
}

export async function updateOrderStatus(orderId, nextStatus) {
  const orders = await getOrders();
  const updatedOrders = orders.map(ord => {
    if (ord.id === orderId) {
      return {
        ...ord,
        status: nextStatus,
        updatedAt: Date.now(),
        ...(nextStatus === "COOKING" ? { startedCookingAt: Date.now() } : {}),
        ...(nextStatus === "READY" ? { readyAt: Date.now() } : {}),
        ...(nextStatus === "SERVED" ? { servedAt: Date.now() } : {})
      };
    }
    return ord;
  });

  try {
    await setDoc(ORDERS_DOC_REF, { orders: updatedOrders, updatedAt: new Date().toISOString() });
  } catch {}
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updatedOrders));
  return updatedOrders;
}

// =====================================================================
// 4. STAFF ROLES (Owner, Waiter, Kitchen)
// =====================================================================
const DEFAULT_STAFF = [
  { id: "staff-1", username: "waiter1", role: "waiter", name: "Ramesh (Floor)", pin: "1122" },
  { id: "staff-2", username: "kitchen1", role: "kitchen", name: "Chef Vikram", pin: "3344" }
];

export async function getStaffList() {
  try {
    const snap = await getDoc(STAFF_DOC_REF);
    if (snap.exists() && Array.isArray(snap.data().staff)) {
      return snap.data().staff;
    }
    await setDoc(STAFF_DOC_REF, { staff: DEFAULT_STAFF, updatedAt: new Date().toISOString() });
    return DEFAULT_STAFF;
  } catch {
    const local = localStorage.getItem(LOCAL_STAFF_KEY);
    return local ? JSON.parse(local) : DEFAULT_STAFF;
  }
}

export async function saveStaffList(staff) {
  try {
    await setDoc(STAFF_DOC_REF, { staff, updatedAt: new Date().toISOString() });
  } catch {}
  localStorage.setItem(LOCAL_STAFF_KEY, JSON.stringify(staff));
  return staff;
}
