/**
 * Input & URL Sanitization Helpers
 * Authentication and session security are enforced server-side by Firebase Authentication
 * and Cloud Firestore Security Rules.
 */

const SQL_NOSQL_PATTERN = /(\b(UNION\s+SELECT|DROP\s+TABLE|DELETE\s+FROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|EXEC\s*\(|xp_cmdshell)\b|--\s|;\s*DROP|\$(?:where|ne|gt|gte|lt|lte|regex|expr|function))/gi;
const MAX_DATA_URL_LENGTH = 150000; // ~110 KB cap to protect Firestore 1 MiB document size limit

export function sanitizeText(value, maxLength = 300) {
  if (typeof value !== "string") return "";
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]*>?/gm, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .replace(SQL_NOSQL_PATTERN, "")
    .trim()
    .slice(0, maxLength);
}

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
      if (key.startsWith("$")) continue;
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
