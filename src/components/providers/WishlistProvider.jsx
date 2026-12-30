"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import { useSession } from "next-auth/react";
import {
  clearWishlistDb,
  removeWishlistDb,
  syncGuestWishlist,
  toggleWishlistDb,
} from "@/actions/server/wishlist";
import {
  EMPTY_WISHLIST,
  readWishlistStorage,
  sanitizeWishlistItem,
  subscribeWishlistStorage,
  writeWishlistStorage,
} from "./wishlistStorage";

const getServerSnapshot = () => EMPTY_WISHLIST;

const WishlistContext = createContext({
  items: EMPTY_WISHLIST,
  count: 0,
  isWishlisted: () => false,
  toggleWishlist: () => false,
  removeFromWishlist: () => {},
  clearWishlist: () => {},
});

export const WishlistProvider = ({ children }) => {
  const { data: session, status } = useSession();
  const items = useSyncExternalStore(
    subscribeWishlistStorage,
    readWishlistStorage,
    getServerSnapshot
  );
  const syncedEmailRef = useRef(null);
  const userEmail = session?.user?.email?.toLowerCase() || "";
  const isAuthed = status === "authenticated" && Boolean(userEmail);

  // Merge guest localStorage wishlist into MongoDB once per signed-in user
  useEffect(() => {
    if (!isAuthed) {
      syncedEmailRef.current = null;
      return;
    }
    if (syncedEmailRef.current === userEmail) return;
    syncedEmailRef.current = userEmail;

    const guestIds = readWishlistStorage().map((item) => String(item._id));
    syncGuestWishlist(guestIds)
      .then((res) => {
        if (res?.success && Array.isArray(res.items)) {
          writeWishlistStorage(res.items);
        }
      })
      .catch((err) => console.error("Wishlist sync error:", err));
  }, [isAuthed, userEmail]);

  const isWishlisted = useCallback(
    (productId) => items.some((item) => String(item._id) === String(productId)),
    [items]
  );

  const toggleWishlist = useCallback(
    (product) => {
      if (!product?._id) return false;
      const current = readWishlistStorage();
      const id = String(product._id);
      const exists = current.some((item) => String(item._id) === id);
      const next = exists
        ? current.filter((item) => String(item._id) !== id)
        : [sanitizeWishlistItem(product), ...current];
      writeWishlistStorage(next);

      if (isAuthed) {
        toggleWishlistDb(id).catch((err) => {
          console.error("Wishlist toggle sync error:", err);
          writeWishlistStorage(current);
        });
      }
      return !exists;
    },
    [isAuthed]
  );

  const removeFromWishlist = useCallback(
    (productId) => {
      const id = String(productId);
      const current = readWishlistStorage();
      writeWishlistStorage(current.filter((item) => String(item._id) !== id));
      if (isAuthed) {
        removeWishlistDb(id).catch((err) => {
          console.error("Wishlist remove sync error:", err);
          writeWishlistStorage(current);
        });
      }
    },
    [isAuthed]
  );

  const clearWishlist = useCallback(() => {
    const current = readWishlistStorage();
    writeWishlistStorage([]);
    if (isAuthed) {
      clearWishlistDb().catch((err) => {
        console.error("Wishlist clear sync error:", err);
        writeWishlistStorage(current);
      });
    }
  }, [isAuthed]);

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
