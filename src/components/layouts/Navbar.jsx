"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { FiHeart, FiMenu, FiSearch, FiShoppingBag } from "react-icons/fi";
import Logo from "./Logo";
import AnnouncementBar from "./AnnouncementBar";
import NavLink from "../Links/NavLink";
import AuthButtons from "../Links/AuthButtons";
import ThemeToggle from "../Links/ThemeToggle";
import { useWishlist } from "../providers/WishlistProvider";
import { getCart } from "@/actions/server/cart";
import { searchProducts } from "@/actions/server/Product";
import { INFO_LINKS, SHOP_PATHS } from "./navData";
import ShopDropdown from "./ShopDropdown";
import NavbarSearchModal from "./NavbarSearchModal";
import MobileNavDrawer from "./MobileNavDrawer";

const emptySubscribe = () => () => {};

const Navbar = () => {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { count: wishlistCount } = useWishlist();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const safeWishlistCount = mounted ? wishlistCount : 0;

  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [shopOpenPath, setShopOpenPath] = useState(null);
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const [searchOpenPath, setSearchOpenPath] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const shopRef = useRef(null);
  const searchInputRef = useRef(null);
  const shopOpen = shopOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;
  const searchOpen = searchOpenPath === pathname;
  const user = session?.user;
  const isAdmin = (user?.role || session?.role) === "admin";
  const isShopActive = SHOP_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const refreshCartCount = useCallback(async () => {
    if (status !== "authenticated") {
      setCartCount(0);
      return;
    }
    try {
      const items = await getCart();
      setCartCount(Array.isArray(items) ? items.reduce((s, i) => s + (Number(i.quantity) || 0), 0) : 0);
    } catch {
      setCartCount(0);
    }
  }, [status]);

  useEffect(() => {
    const timer = setTimeout(refreshCartCount, 0);
    return () => clearTimeout(timer);
  }, [refreshCartCount, pathname]);

  useEffect(() => {
    window.addEventListener("orvella:cart-updated", refreshCartCount);
    return () => window.removeEventListener("orvella:cart-updated", refreshCartCount);
  }, [refreshCartCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!shopOpen) return;
    const onOutside = (e) => shopRef.current && !shopRef.current.contains(e.target) && setShopOpenPath(null);
    const onEsc = (e) => e.key === "Escape" && setShopOpenPath(null);
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [shopOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
    const onEsc = (e) => e.key === "Escape" && setSearchOpenPath(null);
    document.addEventListener("keydown", onEsc);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onEsc);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onEsc = (e) => e.key === "Escape" && setMobileOpenPath(null);
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [mobileOpen]);

  useEffect(() => {
    if (!searchOpen || !searchQuery.trim()) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const results = await searchProducts(searchQuery.trim(), 6);
        if (!cancelled) setSearchResults(Array.isArray(results) ? results : []);
      } catch {
        if (!cancelled) setSearchResults([]);
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, searchOpen]);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (!value.trim()) {
      setSearchResults([]);
      setSearchLoading(false);
    }
  };

  const badgeText = cartCount > 99 ? "99+" : cartCount;

  return (
    <>
      <AnnouncementBar show={showAnnouncement} onDismiss={() => setShowAnnouncement(false)} />

      <nav aria-label="Primary Navigation" className={`w-full bg-white/95 dark:bg-[#111318]/92 backdrop-blur-xl border-b transition-all duration-300 ${scrolled ? "border-orange-200/70 dark:border-white/15 shadow-[0_8px_28px_-14px_rgba(234,88,12,0.18)]" : "border-gray-200/80 dark:border-white/10"}`}>
        <div className="w-full md:w-11/12 max-w-7xl mx-auto px-2.5 sm:px-4 md:px-0 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between gap-1.5 sm:gap-3">
          <div className="flex items-center gap-1 sm:gap-3 min-w-0">
            <button type="button" onClick={() => setMobileOpenPath(pathname)} aria-label="Open menu" aria-expanded={mobileOpen} className="lg:hidden inline-flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors shrink-0">
              <FiMenu className="w-[19px] h-[19px] sm:w-5 sm:h-5" />
            </button>
            <Logo className="h-7 min-[380px]:h-8 sm:h-10 lg:h-11 w-auto" />
          </div>

          <ul className="hidden lg:flex items-center gap-7 xl:gap-8">
            <li><NavLink href="/">Home</NavLink></li>
            <ShopDropdown shopRef={shopRef} pathname={pathname} isShopActive={isShopActive} shopOpen={shopOpen} onOpen={() => setShopOpenPath(pathname)} onClose={() => setShopOpenPath(null)} onToggle={() => setShopOpenPath((p) => (p === pathname ? null : pathname))} />
            {INFO_LINKS.map((link) => (
              <li key={link.href}><NavLink href={link.href}>{link.label}</NavLink></li>
            ))}
          </ul>

          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <ThemeToggle className="hidden sm:inline-flex" />
            <button type="button" onClick={() => setSearchOpenPath(pathname)} aria-label="Search products" className="inline-flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors cursor-pointer">
              <FiSearch className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
            </button>
            <Link href="/wishlist" aria-label={safeWishlistCount > 0 ? `Wishlist, ${safeWishlistCount} saved items` : "Wishlist"} className="hidden sm:inline-flex relative items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors">
              <FiHeart className="w-[18px] h-[18px]" />
              {safeWishlistCount > 0 && <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F1114] dark:bg-white text-white dark:text-[#0F1114] text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-white dark:ring-[#111318]">{safeWishlistCount > 99 ? "99+" : safeWishlistCount}</span>}
            </Link>
            <Link href="/cart" aria-label={cartCount > 0 ? `Shopping cart, ${cartCount} items` : "Shopping cart"} className="relative inline-flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors">
              <FiShoppingBag className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
              {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 sm:top-0.5 sm:right-0.5 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[9.5px] sm:text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-white dark:ring-[#111318] shadow-xs">{badgeText}</span>}
            </Link>
            <div className="hidden sm:block w-px h-5 bg-gray-200 dark:bg-white/15 mx-0.5" />
            <AuthButtons cartCount={cartCount} />
          </div>
        </div>
      </nav>

      <NavbarSearchModal searchOpen={searchOpen} searchInputRef={searchInputRef} searchQuery={searchQuery} searchResults={searchResults} searchLoading={searchLoading} onSearchChange={handleSearchChange} onClose={() => setSearchOpenPath(null)} />
      <MobileNavDrawer mobileOpen={mobileOpen} onClose={() => setMobileOpenPath(null)} onOpenSearch={() => { setMobileOpenPath(null); setSearchOpenPath(pathname); }} safeWishlistCount={safeWishlistCount} cartCount={cartCount} badgeText={badgeText} status={status} isAdmin={isAdmin} user={user} />
    </>
  );
};

export default Navbar;
