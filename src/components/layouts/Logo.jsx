"use client";

import Link from "next/link";
import React, { useId, useSyncExternalStore } from "react";
import { useTheme } from "../providers/ThemeProvider";

const emptySubscribe = () => () => {};

const Logo = ({
  className = "h-10 sm:h-11 w-auto",
  variant = "auto",
  onClick,
}) => {
  const uid = useId().replace(/:/g, "");
  const { isDark } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const gradA = `orvella-loop-a-${uid}`;
  const gradB = `orvella-loop-b-${uid}`;
  const useDarkText = variant === "dark" || (variant === "auto" && mounted && isDark);
  const wordmarkColor = useDarkText ? "#FFFFFF" : "#0F1114";

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Orvella Home"
      className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7426]/50"
    >
      <svg
        viewBox="0 0 226 60"
        className={`select-none ${className}`}
        role="img"
        aria-label="Orvella"
      >
        <defs>
          <linearGradient id={gradA} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={gradB} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>

        {/* Folded Fabric Ribbon Loop Emblem */}
        <g transform="translate(-4, -6)">
          <path
            d="M35 12 C21 12 10 22.5 10 36 C10 49.5 21 60 35 60 C41.5 60 47.4 57.6 51.8 53.7 L43.5 45.2 C41.2 47.2 38.2 48.4 35 48.4 C27.8 48.4 22 42.9 22 36 C22 29.1 27.8 23.6 35 23.6 C39 23.6 42.6 25.3 45 28 L53.5 19.6 C48.9 14.9 42.3 12 35 12 Z"
            fill={`url(#${gradA})`}
          />
          <path
            d="M53.5 19.6 C57.6 23.9 60 29.7 60 36 C60 42.8 57.1 49.1 51.8 53.7 L43.5 45.2 C46.4 42.8 48 39.6 48 36 C48 32.9 46.8 30.1 45 28 Z"
            fill={`url(#${gradB})`}
          />
        </g>

        {/* Wordmark */}
        <text
          x="67"
          y="39"
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
          fontSize="33"
          fontWeight="800"
          letterSpacing="-0.7"
          fill={wordmarkColor}
        >
          orvella
        </text>
        <text
          x="69"
          y="53"
          fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="2.4"
          fill="#EF7426"
        >
          WEAR DAILY
        </text>
      </svg>
    </Link>
  );
};

export default Logo;
