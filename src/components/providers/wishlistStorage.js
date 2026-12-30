const STORAGE_KEY = "orvella-wishlist";
const listeners = new Set();
export const EMPTY_WISHLIST = [];

let cachedRaw = null;
let cachedParsed = EMPTY_WISHLIST;

export const readWishlistStorage = () => {
  if (typeof window === "undefined") return EMPTY_WISHLIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || "[]";
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw);
    cachedRaw = raw;
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_WISHLIST;
    return cachedParsed;
  } catch {
    return EMPTY_WISHLIST;
  }
};

export const writeWishlistStorage = (items) => {
  const raw = JSON.stringify(items);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage errors (e.g. private browsing limits)
  }
  cachedRaw = raw;
  cachedParsed = items;
  listeners.forEach((listener) => listener());
};

export const subscribeWishlistStorage = (listener) => {
  listeners.add(listener);
  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
};

export const sanitizeWishlistItem = (product) => {
  const price = Number(product.price) || 0;
  const discount = Number(product.discount) || 0;
  const finalPrice =
    typeof product.finalPrice === "number"
      ? product.finalPrice
      : Math.round(price - (price * discount) / 100);

  return {
    _id: String(product._id),
    title: product.title || "",
    image: product.image || "/placeholder-product.svg",
    category: product.category || "",
    price,
    discount,
    finalPrice,
    ratings: Number(product.ratings) || 0,
    reviews: Number(product.reviews) || 0,
    sold: Number(product.sold) || 0,
    stock: typeof product.stock === "number" ? product.stock : 1,
  };
};
