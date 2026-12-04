import React, { createContext, startTransition, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';

const ThemeContext = createContext({
  theme: 'dark',
  isDark: true,
  toggleTheme: () => {},
  setTheme: () => {},
});

function applyThemeToDocument(nextTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.add('theme-switching');
  root.classList.remove('dark', 'light');
  root.classList.add(nextTheme);
  root.setAttribute('data-theme', nextTheme);
  try {
    localStorage.setItem('bati-theme', nextTheme);
  } catch {
    // ignore storage errors
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem('bati-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const switchRafRef = useRef(null);

  const scheduleClearSwitching = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (switchRafRef.current) {
      window.cancelAnimationFrame(switchRafRef.current);
    }
    switchRafRef.current = window.requestAnimationFrame(() => {
      switchRafRef.current = window.requestAnimationFrame(() => {
        document.documentElement.classList.remove('theme-switching');
        switchRafRef.current = null;
      });
    });
  }, []);

  useLayoutEffect(() => {
    applyThemeToDocument(theme);
    scheduleClearSwitching();
  }, [theme, scheduleClearSwitching]);

  const setTheme = useCallback(
    (nextOrUpdater) => {
      const current = document.documentElement.classList.contains('light') ? 'light' : 'dark';
      const resolved =
        typeof nextOrUpdater === 'function' ? nextOrUpdater(current) : nextOrUpdater;
      const safeTheme = resolved === 'light' ? 'light' : 'dark';
      applyThemeToDocument(safeTheme);
      scheduleClearSwitching();
      startTransition(() => {
        setThemeState(safeTheme);
      });
    },
    [scheduleClearSwitching]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  const value = useMemo(
    () => ({ theme, isDark: theme === 'dark', toggleTheme, setTheme }),
    [theme, toggleTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
