"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];
const ADMIN_ROUTES = ["/dashboard", "/orders", "/add-product"];

const SiteShell = ({ children }) => {
  const pathname = usePathname() || "";
  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isAdminPage = ADMIN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isAuthPage || isAdminPage) {
    return (
      <main className="min-h-svh w-full">
        <Suspense fallback={<div className="min-h-svh flex items-center justify-center">Loading...</div>}>
          {children}
        </Suspense>
      </main>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full print:hidden">
        <Navbar />
      </header>
      <main className="w-full min-h-[calc(100svh-285px)] print:w-full">
        <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
      </main>
      <footer className="w-full dark:border-t dark:border-white/10 print:hidden">
        <Footer />
      </footer>
    </>
  );
};

export default SiteShell;
