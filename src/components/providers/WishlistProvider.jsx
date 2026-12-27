"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

const STORAGE_KEY = "orvella-wishlist";
const listeners = new Set();
const EMPTY_ARRAY = [];

let cachedRaw = null;
let cachedParsed = EMPTY_ARRAY;

const notify = () => {
  listeners.forEach((listener) => listener());
};

const readWishlist = () => {
  if (typeof window === "undefined") return EMPTY_ARRAY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || "[]";
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw);
    cachedRaw = raw;
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_ARRAY;
    return cachedParsed;
  } catch {
    return EMPTY_ARRAY;
  }
};

const writeWishlist = (items) => {
  const raw = JSON.stringify(items);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage errors (e.g. private browsing limits)
  }
  cachedRaw = raw;
  cachedParsed = items;
  notify();
};

const subscribe = (listener) => {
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

const getServerSnapshot = () => EMPTY_ARRAY;

const WishlistContext = createContext({
  items: EMPTY_ARRAY,
  count: 0,
  isWishlisted: () => false,
  toggleWishlist: () => false,
  removeFromWishlist: () => {},
  clearWishlist: () => {},
});

const sanitizeProduct = (product) => {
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

export const WishlistProvider = ({ children }) => {
  const items = useSyncExternalStore(subscribe, readWishlist, getServerSnapshot);

  const isWishlisted = useCallback(
    (productId) => items.some((item) => String(item._id) === String(productId)),
    [items]
  );

  const toggleWishlist = useCallback((product) => {
    if (!product?._id) return false;
    const current = readWishlist();
    const id = String(product._id);
    const exists = current.some((item) => String(item._id) === id);
    if (exists) {
      writeWishlist(current.filter((item) => String(item._id) !== id));
      return false;
    }
    writeWishlist([sanitizeProduct(product), ...current]);
    return true;
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    const id = String(productId);
    const current = readWishlist();
    writeWishlist(current.filter((item) => String(item._id) !== id));
  }, []);

  const clearWishlist = useCallback(() => {
    writeWishlist([]);
  }, []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [items, isWishlisted, toggleWishlist, removeFromWishlist, clearWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);

export default WishlistProvider;
