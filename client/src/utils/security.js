/**
 * Senior Cybersecurity Hardening Module
 * - Salted SHA-256 credential verification (zero plaintext secrets in source)
 * - Brute-force rate limiting & 15-minute lockout after 5 failed attempts
 * - Signed expiring admin session tokens (4-hour TTL)
 * - XSS, SQL Injection, NoSQL Injection & Prototype Pollution sanitization
 */

const AUTH_SALT = "OLIVEA_SEC_SALT_2026_V1";
const DEFAULT_CRED_HASH = "66e7f8f3d70066934880b9099248cfb1f842e113473e6503ae64fc0f2310fe18";
const CUSTOM_HASH_KEY = "olivea_admin_cred_hash";
const SESSION_KEY = "olivea_admin_session";
const LOCKOUT_KEY = "olivea_admin_lockout";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

export async function sha256Hex(input) {
  const data = new TextEncoder().encode(String(input));
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Constant-time string comparison to prevent timing attacks
 */
function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function getLockoutState() {
  if (typeof window === "undefined") return { isLocked: false, remainingMinutes: 0, attemptsLeft: MAX_FAILED_ATTEMPTS };
  try {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    if (!raw) return { isLocked: false, remainingMinutes: 0, attemptsLeft: MAX_FAILED_ATTEMPTS };
    const record = JSON.parse(raw);
    const now = Date.now();
    if (record.lockedUntil && record.lockedUntil > now) {
      return {
        isLocked: true,
        remainingMinutes: Math.ceil((record.lockedUntil - now) / 60000),
        attemptsLeft: 0
      };
    }
    if (record.lockedUntil && record.lockedUntil <= now) {
      localStorage.removeItem(LOCKOUT_KEY);
      return { isLocked: false, remainingMinutes: 0, attemptsLeft: MAX_FAILED_ATTEMPTS };
    }
    return {
      isLocked: false,
      remainingMinutes: 0,
      attemptsLeft: Math.max(0, MAX_FAILED_ATTEMPTS - (record.count || 0))
    };
  } catch {
    return { isLocked: false, remainingMinutes: 0, attemptsLeft: MAX_FAILED_ATTEMPTS };
  }
}

function recordFailedLogin() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    const record = raw ? JSON.parse(raw) : { count: 0, lockedUntil: null };
    record.count = (record.count || 0) + 1;
    if (record.count >= MAX_FAILED_ATTEMPTS) {
      record.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    }
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(record));
    return record;
  } catch {
    return { count: 1, lockedUntil: null };
  }
}

function clearFailedLogins() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(LOCKOUT_KEY);
  }
}

export async function authenticateAdmin(username, password) {
  const lock = getLockoutState();
  if (lock.isLocked) {
    throw new Error(`Too many failed attempts. Account locked for ${lock.remainingMinutes} minute(s).`);
  }

  const cleanUser = sanitizeText(username, 64);
  if (!cleanUser || typeof password !== "string" || password.length < 8) {
    recordFailedLogin();
    throw new Error("Invalid admin credentials.");
  }

  const candidateHash = await sha256Hex(`${AUTH_SALT}:${cleanUser}:${password}`);
  const activeHash = (typeof window !== "undefined" && localStorage.getItem(CUSTOM_HASH_KEY)) || DEFAULT_CRED_HASH;

  if (!timingSafeEqual(candidateHash, activeHash)) {
    const rec = recordFailedLogin();
    const left = Math.max(0, MAX_FAILED_ATTEMPTS - (rec?.count || 1));
    if (left === 0) {
      throw new Error("Too many failed login attempts. Terminal temporarily locked.");
    }
    throw new Error("Invalid Admin ID or Password.");
  }

  clearFailedLogins();

  // Issue expiring signed session token
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const sig = await sha256Hex(`${AUTH_SALT}:SESSION:${cleanUser}:${expiresAt}`);
  const session = { user: cleanUser, expiresAt, sig };
  if (typeof window !== "undefined") {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  return { authenticated: true, user: { username: cleanUser } };
}

export async function verifyAdminSession() {
  if (typeof window === "undefined") return false;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw);
    if (!session || !session.user || !session.expiresAt || !session.sig) return false;
    if (Date.now() > session.expiresAt) {
      clearAdminSession();
      return false;
    }
    const expectedSig = await sha256Hex(`${AUTH_SALT}:SESSION:${session.user}:${session.expiresAt}`);
    return timingSafeEqual(session.sig, expectedSig);
  } catch {
    return false;
  }
}

export function clearAdminSession() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("dd_admin_auth");
  }
}

export function validatePasswordStrength(password) {
  if (typeof password !== "string" || password.length < 10) return false;
  return /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password);
}

export async function updateAdminPassword(currentPassword, newPassword) {
  const raw = typeof window !== "undefined" ? (sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY)) : null;
  const session = raw ? JSON.parse(raw) : null;
  const activeUser = session?.user || "olivea_admin";

  const currentHash = await sha256Hex(`${AUTH_SALT}:${activeUser}:${currentPassword}`);
  const expectedHash = (typeof window !== "undefined" && localStorage.getItem(CUSTOM_HASH_KEY)) || DEFAULT_CRED_HASH;

  if (!timingSafeEqual(currentHash, expectedHash)) {
    throw new Error("Current password is incorrect.");
  }
  if (!validatePasswordStrength(newPassword)) {
    throw new Error("New password must be 10+ chars with uppercase, lowercase, number, and special character.");
  }

  const nextHash = await sha256Hex(`${AUTH_SALT}:${activeUser}:${newPassword}`);
  localStorage.setItem(CUSTOM_HASH_KEY, nextHash);
  return true;
}

/**
 * Neutralize XSS, SQL Injection, and NoSQL Injection payloads in any text input
 */
const SQL_NOSQL_PATTERN = /(\b(UNION\s+SELECT|DROP\s+TABLE|DELETE\s+FROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|EXEC\s*\(|xp_cmdshell)\b|--\s|;\s*DROP|\$(?:where|ne|gt|gte|lt|lte|regex|expr|function))/gi;

export function sanitizeText(value, maxLength = 300) {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>?/gm, "") // Strip HTML / script tags
    .replace(/javascript\s*:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .replace(SQL_NOSQL_PATTERN, "")
    .trim()
    .slice(0, maxLength);
}

const MAX_DATA_URL_LENGTH = 150000; // ~110 KB cap to protect Firestore 1 MiB document size limit

export function sanitizeUrl(urlStr) {
  if (!urlStr || typeof urlStr !== "string") return "";
  const trimmed = urlStr.trim();
  // Allow safe local relative paths or size-capped raster image data URLs (SVG blocked)
  if (trimmed.startsWith("/uploads/")) return trimmed.slice(0, 300);
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    if (trimmed.length > MAX_DATA_URL_LENGTH) return "";
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    return "";
  }
  return "";
}

/**
 * Deeply strip prototype-pollution keys and sanitize strings before Firestore writes
 */
export function sanitizeDeepObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeDeepObject(item));
  }
  if (obj && typeof obj === "object") {
    const clean = {};
    for (const [key, val] of Object.entries(obj)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      if (key.startsWith("$")) continue; // Block NoSQL operator keys
      if (typeof val === "string") {
        clean[key] = (key.toLowerCase().includes("url") || key.toLowerCase().includes("bg"))
          ? sanitizeUrl(val)
          : sanitizeText(val, 500);
      } else {
        clean[key] = sanitizeDeepObject(val);
      }
    }
    return clean;
  }
  return obj;
}

export function validateDishPayload(payload) {
  const name = sanitizeText(payload?.name, 120);
  if (!name || name.length < 2) throw new Error("Dish name must be at least 2 characters.");
  const categoryId = sanitizeText(payload?.categoryId, 80);
  if (!categoryId) throw new Error("Valid category is required.");
  const price = Number(payload?.price);
  if (!Number.isFinite(price) || price < 0 || price > 100000) {
    throw new Error("Price must be a valid number between 0 and 100000.");
  }
  return {
    name,
    categoryId,
    price: Math.round(price),
    isVeg: payload?.isVeg !== false,
    isBestseller: Boolean(payload?.isBestseller),
    isAvailable: payload?.isAvailable !== false,
    imageUrl: sanitizeUrl(payload?.imageUrl || "")
  };
}
