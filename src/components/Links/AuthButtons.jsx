"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import AccountMenuDropdown from "./AccountMenuDropdown";

const getInitials = (name, email) => {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
};

const AuthButtons = ({ cartCount = 0 }) => {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState(null);
  const [failedImgSrc, setFailedImgSrc] = useState(null);
  const menuRef = useRef(null);

  const open = openPath === pathname;
  const user = session?.user;
  const userRole = user?.role || session?.role;
  const isAdmin = userRole === "admin";
  const firstName = user?.name?.trim().split(/\s+/)[0] || "Account";
  const initials = getInitials(user?.name, user?.email);
  const showImage = Boolean(user?.image) && failedImgSrc !== user?.image;
  const closeMenu = () => setOpenPath(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        closeMenu();
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") closeMenu();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  if (status === "loading") {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-[60px] sm:h-9 sm:w-[92px] rounded-full bg-orange-100/70 dark:bg-white/10 animate-pulse"
      />
    );
  }

  if (status !== "authenticated") {
    return (
      <Link
        href="/login"
        className="inline-flex items-center justify-center h-8 px-2.5 min-[380px]:px-3.5 sm:h-9 sm:px-5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[12px] sm:text-[13.5px] font-semibold whitespace-nowrap shadow-sm shadow-orange-500/25 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/50 focus-visible:ring-offset-2"
      >
        Sign In
      </Link>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className={`inline-flex items-center gap-1 sm:gap-2 h-8 sm:h-9 pl-0.5 pr-1.5 sm:pl-1 sm:pr-2.5 rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/40 ${
          open
            ? "border-[#EF7426]/50 bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C]"
            : "border-gray-200 bg-white text-gray-800 hover:border-[#EF7426]/40 hover:bg-orange-50/60 dark:border-white/15 dark:bg-white/[0.05] dark:text-gray-100 dark:hover:bg-white/[0.1]"
        }`}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user?.name || "User"}
            referrerPolicy="no-referrer"
            onError={() => setFailedImgSrc(user.image)}
            className="h-7 w-7 rounded-full object-cover ring-1 ring-orange-200"
          />
        ) : (
          <span className="h-7 w-7 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[11px] font-bold flex items-center justify-center">
            {initials}
          </span>
        )}
        <span className="hidden xl:inline text-[13.5px] font-semibold max-w-[96px] truncate">
          {firstName}
        </span>
        <FiChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            open ? "rotate-180 text-[#EA580C]" : "text-gray-500"
          }`}
        />
      </button>

      {open && (
        <AccountMenuDropdown
          user={user}
          isAdmin={isAdmin}
          initials={initials}
          showImage={showImage}
          onImageError={() => setFailedImgSrc(user.image)}
          cartCount={cartCount}
          onClose={closeMenu}
        />
      )}
    </div>
  );
};

export default AuthButtons;
