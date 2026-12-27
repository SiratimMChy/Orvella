"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { FiMenu, FiX } from "react-icons/fi";
import Logo from "@/components/layouts/Logo";
import ThemeToggle from "@/components/Links/ThemeToggle";
import AdminSidebarBody from "./AdminSidebarBody";

const AdminShell = ({ active = "dashboard", children }) => {
  const { data: session } = useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-svh w-full bg-[#F7F7F8] dark:bg-[#0B0C0F] flex">
      <aside className="hidden lg:block w-[240px] shrink-0 bg-white dark:bg-[#14161B] border-r border-gray-200/80 dark:border-white/10 sticky top-0 h-svh">
        <AdminSidebarBody active={active} user={session?.user} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full bg-white dark:bg-[#14161B] border-r border-gray-200 dark:border-white/10 shadow-2xl">
            <button
              type="button"
              aria-label="Close admin menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-3.5 right-3 h-8 w-8 rounded-lg inline-flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10 cursor-pointer"
            >
              <FiX className="w-4 h-4" />
            </button>
            <AdminSidebarBody
              active={active}
              user={session?.user}
              onNavigate={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-40 h-14 px-3.5 bg-white/95 dark:bg-[#14161B]/95 backdrop-blur-md border-b border-gray-200/80 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setDrawerOpen(true)}
              className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <Logo className="h-5 w-auto" />
            <span className="px-1.5 py-0.5 rounded bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] text-[9px] font-bold uppercase tracking-wider shrink-0">
              Admin
            </span>
          </div>
          <ThemeToggle />
        </header>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminShell;
