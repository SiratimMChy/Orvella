"use client";

import React, { createContext, useCallback, useContext, useSyncExternalStore } from "react";

const STORAGE_KEY = "orvella-theme";
const listeners = new Set();

const notify = () => {
  listeners.forEach((listener) => listener());
};

const readStoredTheme = () => {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

const applyThemeToDom = (nextTheme) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", nextTheme === "dark");
  root.setAttribute("data-theme", nextTheme);
};

const subscribe = (listener) => {
  listeners.add(listener);

  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY) {
      applyThemeToDom(readStoredTheme());
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
};

const getSnapshot = () => readStoredTheme();
const getServerSnapshot = () => "light";

const ThemeContext = createContext({
  theme: "light",
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((nextTheme) => {
    const value = nextTheme === "dark" ? "dark" : "light";
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
    applyThemeToDom(value);
    notify();
  }, []);

  const toggleTheme = useCallback(() => {
    const current = readStoredTheme();
    setTheme(current === "dark" ? "light" : "dark");
  }, [setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "dark",
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeProvider;
