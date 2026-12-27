"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  FiArrowRight,
  FiChevronDown,
  FiGrid,
  FiHeart,
  FiLoader,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiPlusCircle,
  FiSearch,
  FiShoppingBag,
  FiTag,
  FiUser,
  FiX,
} from "react-icons/fi";
import Logo from "./Logo";
import NavLink from "../Links/NavLink";
import AuthButtons from "../Links/AuthButtons";
import ThemeToggle from "../Links/ThemeToggle";
import { useWishlist } from "../providers/WishlistProvider";
import { getCart } from "@/actions/server/cart";
import { searchProducts } from "@/actions/server/Product";

const SHOP_LINKS = [
  {
    href: "/products",
    label: "All Products",
    desc: "Explore the complete collection",
    icon: FiGrid,
  },
  {
    href: "/men",
    label: "Men Wear",
    desc: "Shirts, outerwear & daily essentials",
    icon: FiTag,
  },
  {
    href: "/ladies",
    label: "Ladies Wear",
    desc: "Modern silhouettes & refined looks",
    icon: FiTag,
  },
  {
    href: "/kids",
    label: "Kids Wear",
    desc: "Soft, playful & durable styles",
    icon: FiTag,
  },
];

const INFO_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
];

const SHOP_PATHS = ["/products", "/men", "/ladies", "/kids"];
const emptySubscribe = () => () => {};

const Navbar = () => {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { count: wishlistCount } = useWishlist();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const safeWishlistCount = mounted ? wishlistCount : 0;

  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  // Route-keyed open states so overlays close automatically on navigation without effects
  const [shopOpenPath, setShopOpenPath] = useState(null);
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const [searchOpenPath, setSearchOpenPath] = useState(null);

  const shopOpen = shopOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;
  const searchOpen = searchOpenPath === pathname;

  const [cartCount, setCartCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const shopRef = useRef(null);
  const searchInputRef = useRef(null);

  const user = session?.user;
  const userRole = user?.role || session?.role;
  const isAdmin = userRole === "admin";

  const isShopActive = SHOP_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  // Sync cart badge count
  const refreshCartCount = useCallback(async () => {
    if (status !== "authenticated") {
      setCartCount(0);
      return;
    }
    try {
      const items = await getCart();
      const total = Array.isArray(items)
        ? items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
        : 0;
      setCartCount(total);
    } catch {
      setCartCount(0);
    }
  }, [status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshCartCount();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshCartCount, pathname]);

  useEffect(() => {
    const handleCartUpdated = () => {
      refreshCartCount();
    };
    window.addEventListener("orvella:cart-updated", handleCartUpdated);
    return () => {
      window.removeEventListener("orvella:cart-updated", handleCartUpdated);
    };
  }, [refreshCartCount]);

  // Scroll shadow effect
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close Shop dropdown on outside click / Escape
  useEffect(() => {
    if (!shopOpen) return;
    const handleClickOutside = (e) => {
      if (shopRef.current && !shopRef.current.contains(e.target)) {
        setShopOpenPath(null);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setShopOpenPath(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [shopOpen]);

  // Lock body scroll when mobile drawer or search modal is open
  useEffect(() => {
    if (mobileOpen || searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  // Focus input & Escape handler for search modal
  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
    const handleEscape = (e) => {
      if (e.key === "Escape") setSearchOpenPath(null);
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [searchOpen]);

  // Global Escape for mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (e) => {
      if (e.key === "Escape") setMobileOpenPath(null);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [mobileOpen]);

  // Debounced live product search
  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const results = await searchProducts(trimmed, 6);
        if (!cancelled) {
          setSearchResults(Array.isArray(results) ? results : []);
        }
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
  const trimmedQuery = searchQuery.trim();

  return (
    <>
      {/* Signature Orange Gradient Announcement Bar */}
      {showAnnouncement && (
        <div className="relative bg-gradient-to-r from-[#F97316] via-[#EF7426] to-[#EA580C] text-white">
          <div className="w-full md:w-11/12 max-w-7xl mx-auto px-7 sm:px-10 h-8 flex items-center justify-center text-[10.5px] sm:text-xs font-semibold tracking-wide">
            <p className="truncate">
              <span>
                New Season<span className="hidden sm:inline"> Collection</span> — Up to 25% OFF
              </span>
              <Link
                href="/products"
                className="ml-1.5 sm:ml-2 font-bold text-white underline underline-offset-2 hover:text-orange-100 transition-colors"
              >
                Shop Now
              </Link>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors"
          >
            <FiX className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Sticky Navigation Bar */}
      <nav
        aria-label="Primary Navigation"
        className={`w-full bg-white/95 dark:bg-[#111318]/92 backdrop-blur-xl border-b transition-all duration-300 ${
          scrolled
            ? "border-orange-200/70 dark:border-white/15 shadow-[0_8px_28px_-14px_rgba(234,88,12,0.18)]"
            : "border-gray-200/80 dark:border-white/10"
        }`}
      >
        <div className="w-full md:w-11/12 max-w-7xl mx-auto px-2.5 sm:px-4 md:px-0 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left: Mobile Trigger + Logo */}
          <div className="flex items-center gap-1 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpenPath(pathname)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors shrink-0"
            >
              <FiMenu className="w-[19px] h-[19px] sm:w-5 sm:h-5" />
            </button>

            <Logo className="h-7 min-[380px]:h-8 sm:h-10 lg:h-11 w-auto" />
          </div>

          {/* Center: Desktop Nav Links */}
          <ul className="hidden lg:flex items-center gap-7 xl:gap-8">
            <li>
              <NavLink href="/">Home</NavLink>
            </li>

            {/* Shop Dropdown */}
            <li
              ref={shopRef}
              className="relative"
              onMouseEnter={() => setShopOpenPath(pathname)}
              onMouseLeave={() => setShopOpenPath(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setShopOpenPath((prev) => (prev === pathname ? null : pathname))
                }
                aria-expanded={shopOpen}
                aria-haspopup="menu"
                className={`relative inline-flex items-center gap-1 py-2 text-[14.5px] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40 rounded-sm after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2.5px] after:rounded-full after:bg-gradient-to-r after:from-[#F97316] after:to-[#EA580C] after:transition-transform after:duration-200 after:origin-center ${
                  isShopActive || shopOpen
                    ? "text-[#EA580C] dark:text-[#FB923C] after:scale-x-100"
                    : "text-gray-700 hover:text-[#EA580C] dark:text-gray-200 dark:hover:text-[#FB923C] after:scale-x-0 hover:after:scale-x-100"
                }`}
              >
                Shop
                <FiChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    shopOpen ? "rotate-180 text-[#EA580C]" : "text-gray-500"
                  }`}
                />
              </button>

              {shopOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 z-50">
                  <div
                    role="menu"
                    className="w-72 p-2 rounded-2xl bg-white dark:bg-[#14161B] border border-gray-200 dark:border-white/10 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.22)]"
                  >
                    {SHOP_LINKS.map((item, idx) => {
                      const Icon = item.icon;
                      const isActive =
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);
                      return (
                        <React.Fragment key={item.href}>
                          {idx === 1 && (
                            <div className="my-1.5 mx-2 border-t border-gray-100 dark:border-white/10" />
                          )}
                          <Link
                            href={item.href}
                            role="menuitem"
                            onClick={() => setShopOpenPath(null)}
                            className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors duration-150 ${
                              isActive
                                ? "bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C]"
                                : "hover:bg-orange-50/70 text-gray-800 dark:text-gray-200 dark:hover:bg-white/[0.06]"
                            }`}
                          >
                            <span
                              className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                                isActive
                                  ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white shadow-sm shadow-orange-500/20"
                                  : "bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C] group-hover:bg-gradient-to-r group-hover:from-[#F97316] group-hover:to-[#EA580C] group-hover:text-white"
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-[13.5px] font-bold leading-snug group-hover:text-[#EA580C] dark:group-hover:text-[#FB923C] transition-colors">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                                {item.desc}
                              </p>
                            </div>
                            <FiArrowRight className="w-3.5 h-3.5 text-[#EA580C] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150" />
                          </Link>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}
            </li>

            {INFO_LINKS.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href}>{link.label}</NavLink>
              </li>
            ))}
          </ul>

          {/* Right: Theme, Search, Cart, Auth */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <ThemeToggle className="hidden sm:inline-flex" />

            <button
              type="button"
              onClick={() => setSearchOpenPath(pathname)}
              aria-label="Search products"
              className="inline-flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40 cursor-pointer"
            >
              <FiSearch className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
            </button>

            <Link
              href="/wishlist"
              aria-label={
                safeWishlistCount > 0
                  ? `Wishlist, ${safeWishlistCount} saved items`
                  : "Wishlist"
              }
              className="hidden sm:inline-flex relative items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40"
            >
              <FiHeart className="w-[18px] h-[18px]" />
              {safeWishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F1114] dark:bg-white text-white dark:text-[#0F1114] text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-white dark:ring-[#111318]">
                  {safeWishlistCount > 99 ? "99+" : safeWishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={
                cartCount > 0 ? `Shopping cart, ${cartCount} items` : "Shopping cart"
              }
              className="relative inline-flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 rounded-full text-gray-700 hover:text-[#EA580C] hover:bg-orange-50 dark:text-gray-200 dark:hover:text-[#FB923C] dark:hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40"
            >
              <FiShoppingBag className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 sm:top-0.5 sm:right-0.5 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[9.5px] sm:text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-white dark:ring-[#111318] shadow-xs">
                  {badgeText}
                </span>
              )}
            </Link>

            <div className="hidden sm:block w-px h-5 bg-gray-200 dark:bg-white/15 mx-0.5" />

            <AuthButtons cartCount={cartCount} />
          </div>
        </div>
      </nav>

      {/* Live Search Modal Overlay */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
          className="fixed inset-0 z-[70] flex items-start justify-center pt-16 sm:pt-24 px-4"
        >
          <div
            onClick={() => setSearchOpenPath(null)}
            className="fixed inset-0 bg-gray-900/45 backdrop-blur-xs"
          />

          <div className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-[#14161B] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.4)] border border-gray-200 dark:border-white/10 overflow-hidden z-10">
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-4 sm:px-5 h-14 border-b border-gray-100 dark:border-white/10">
              {searchLoading ? (
                <FiLoader className="w-5 h-5 text-[#EA580C] animate-spin shrink-0" />
              ) : (
                <FiSearch className="w-5 h-5 text-[#EA580C] shrink-0" />
              )}
              <input
                ref={searchInputRef}
                id="navbar-search-input"
                name="search"
                type="text"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search shirts, dresses, kids wear, brands..."
                className="flex-1 h-full bg-transparent text-[15px] font-medium text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="p-1.5 rounded-full text-gray-400 hover:text-[#EA580C] hover:bg-orange-50 dark:hover:bg-white/10 transition-colors"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpenPath(null)}
                className="hidden sm:inline-flex items-center px-2 py-1 rounded-md border border-gray-200 dark:border-white/15 text-[11px] font-semibold text-gray-500 dark:text-gray-400 hover:text-[#EA580C] hover:border-orange-200 transition-colors"
              >
                ESC
              </button>
            </div>

            {/* Search Body */}
            <div className="max-h-[60vh] overflow-y-auto p-4">
              {!trimmedQuery ? (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3">
                    Quick Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SHOP_LINKS.map((cat) => (
                      <Link
                        key={cat.href}
                        href={cat.href}
                        onClick={() => setSearchOpenPath(null)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-orange-50 dark:bg-orange-500/15 hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#EA580C] hover:text-white text-[13px] font-semibold text-[#EA580C] dark:text-[#FB923C] transition-all"
                      >
                        {cat.label}
                        <FiArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : searchLoading && searchResults.length === 0 ? (
                <div className="py-10 text-center text-sm font-medium text-gray-500 dark:text-gray-400">
                  Searching products...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-2">
                    Matching Products
                  </p>
                  {searchResults.map((product) => (
                    <Link
                      key={product._id}
                      href={`/products/${product._id}`}
                      onClick={() => setSearchOpenPath(null)}
                      className="flex items-center gap-3.5 p-2 rounded-xl hover:bg-orange-50/70 dark:hover:bg-white/[0.06] transition-colors group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/placeholder-product.svg";
                        }}
                        className="h-14 w-12 rounded-lg object-cover bg-gray-100 dark:bg-white/10 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold text-gray-900 dark:text-white group-hover:text-[#EA580C] dark:group-hover:text-[#FB923C] truncate transition-colors">
                          {product.title}
                        </p>
                        <p className="text-[12px] text-gray-500 dark:text-gray-400">
                          {product.category}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[14px] font-bold text-[#EA580C] dark:text-[#FB923C]">
                          ৳{product.finalPrice.toLocaleString()}
                        </p>
                        {product.discount > 0 && (
                          <p className="text-[11px] text-gray-400 line-through">
                            ৳{product.price.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                  <div className="pt-2 mt-2 border-t border-gray-100 dark:border-white/10">
                    <Link
                      href="/products"
                      onClick={() => setSearchOpenPath(null)}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-[13.5px] font-semibold text-[#EA580C] dark:text-[#FB923C] hover:bg-orange-50 dark:hover:bg-white/[0.06] transition-colors"
                    >
                      View All Products
                      <FiArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    No products found for &ldquo;{trimmedQuery}&rdquo;
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Try another keyword or browse our categories.
                  </p>
                  <Link
                    href="/products"
                    onClick={() => setSearchOpenPath(null)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-semibold transition-all"
                  >
                    Browse All Products
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Slide-In Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-300 ${
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileOpenPath(null)}
          className="fixed inset-0 bg-gray-900/45 backdrop-blur-xs"
        />

        {/* Drawer Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className={`fixed top-0 left-0 bottom-0 w-[85vw] max-w-xs bg-white dark:bg-[#111318] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-4 h-16 border-b border-gray-100 dark:border-white/10 shrink-0">
            <Logo className="h-9 w-auto" onClick={() => setMobileOpenPath(null)} />
            <button
              type="button"
              onClick={() => setMobileOpenPath(null)}
              aria-label="Close menu"
              className="inline-flex items-center justify-center h-9 w-9 rounded-full text-gray-600 dark:text-gray-300 hover:text-[#EA580C] hover:bg-orange-50 dark:hover:bg-white/10 transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Search Trigger + Theme Toggle */}
          <div className="px-4 pt-4 pb-2 space-y-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpenPath(null);
                setSearchOpenPath(pathname);
              }}
              className="w-full flex items-center gap-2.5 h-10 px-3.5 rounded-xl bg-gray-100 dark:bg-white/[0.06] hover:bg-orange-50 dark:hover:bg-white/[0.1] text-[13.5px] font-medium text-gray-500 dark:text-gray-300 hover:text-[#EA580C] transition-colors"
            >
              <FiSearch className="w-4 h-4 shrink-0" />
              <span>Search products...</span>
            </button>
            <ThemeToggle variant="drawer" />
          </div>

          {/* Scrollable Links */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
            <div>
              <p className="px-3.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Shop
              </p>
              <div className="space-y-0.5">
                {SHOP_LINKS.map((item) => (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    variant="mobile"
                    onClick={() => setMobileOpenPath(null)}
                  >
                    <span>{item.label}</span>
                    <FiArrowRight className="w-3.5 h-3.5 opacity-60" />
                  </NavLink>
                ))}
              </div>
            </div>

            <div>
              <p className="px-3.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Explore
              </p>
              <div className="space-y-0.5">
                <NavLink
                  href="/"
                  variant="mobile"
                  onClick={() => setMobileOpenPath(null)}
                >
                  Home
                </NavLink>
                <NavLink
                  href="/wishlist"
                  variant="mobile"
                  onClick={() => setMobileOpenPath(null)}
                >
                  <span className="flex items-center gap-2.5">
                    <FiHeart className="w-4 h-4 opacity-80" />
                    Wishlist
                  </span>
                  {safeWishlistCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10.5px] font-bold leading-none">
                      {safeWishlistCount > 99 ? "99+" : safeWishlistCount}
                    </span>
                  )}
                </NavLink>
                {INFO_LINKS.map((link) => (
                  <NavLink
                    key={link.href}
                    href={link.href}
                    variant="mobile"
                    onClick={() => setMobileOpenPath(null)}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </div>

            {status === "authenticated" && (
              <div>
                <p className="px-3.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  {isAdmin ? "Admin" : "Account"}
                </p>
                <div className="space-y-0.5">
                  {isAdmin ? (
                    <>
                      <NavLink
                        href="/orders"
                        variant="mobile"
                        onClick={() => setMobileOpenPath(null)}
                      >
                        <span className="flex items-center gap-2.5">
                          <FiPackage className="w-4 h-4 opacity-80" />
                          Manage Orders
                        </span>
                      </NavLink>
                      <NavLink
                        href="/add-product"
                        variant="mobile"
                        onClick={() => setMobileOpenPath(null)}
                      >
                        <span className="flex items-center gap-2.5">
                          <FiPlusCircle className="w-4 h-4 opacity-80" />
                          Manage Products
                        </span>
                      </NavLink>
                    </>
                  ) : (
                    <NavLink
                      href="/my-orders"
                      variant="mobile"
                      onClick={() => setMobileOpenPath(null)}
                    >
                      <span className="flex items-center gap-2.5">
                        <FiUser className="w-4 h-4 opacity-80" />
                        My Orders
                      </span>
                    </NavLink>
                  )}

                  <NavLink
                    href="/cart"
                    variant="mobile"
                    onClick={() => setMobileOpenPath(null)}
                  >
                    <span className="flex items-center gap-2.5">
                      <FiShoppingBag className="w-4 h-4 opacity-80" />
                      Shopping Cart
                    </span>
                    {cartCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10.5px] font-bold leading-none">
                        {badgeText}
                      </span>
                    )}
                  </NavLink>
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-gray-100 dark:border-white/10 bg-orange-50/40 dark:bg-white/[0.03] shrink-0">
            {status === "authenticated" ? (
              <div className="space-y-3">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-gray-900 dark:text-white truncate">
                    {user?.name || "Orvella Member"}
                  </p>
                  <p className="text-[12px] text-gray-500 dark:text-gray-400 truncate">
                    {user?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpenPath(null);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl border border-orange-200 dark:border-orange-500/30 bg-white dark:bg-transparent text-[#C2410C] dark:text-[#FB923C] hover:bg-orange-50 dark:hover:bg-orange-500/10 text-[13.5px] font-semibold transition-colors"
                >
                  <FiLogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpenPath(null)}
                  className="inline-flex items-center justify-center h-10 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[13.5px] font-semibold shadow-sm shadow-orange-500/20 transition-all"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpenPath(null)}
                  className="inline-flex items-center justify-center h-10 rounded-xl border-2 border-[#EF7426] bg-white dark:bg-transparent hover:bg-orange-50 dark:hover:bg-orange-500/10 text-[#EA580C] dark:text-[#FB923C] text-[13.5px] font-semibold transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
};

export default Navbar;
