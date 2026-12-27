"use client";

import Link from "next/link";
import React from "react";
import { BiSolidErrorAlt } from "react-icons/bi";

const ErrorPage = () => {
  return (
    <div className="flex flex-col min-h-[75svh] bg-gray-50 dark:bg-[#0B0C0F] justify-center items-center gap-3 px-4 text-center">
      <BiSolidErrorAlt size={96} className="text-[#EF7426]" />
      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
        Something went wrong
      </h1>
      <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-md">
        An unexpected error has occurred. Please try returning to the homepage.
      </p>
      <Link
        href="/"
        className="mt-2 h-10 px-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-bold transition-all"
      >
        Go to Home
      </Link>
    </div>
  );
};

export default ErrorPage;
