/**
 * ThemeContext.jsx
 * src/context/ThemeContext.jsx
 */
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext({ dark: false, toggleTheme: () => {}, setDarkMode: () => {} });

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    try {
      const stored = localStorage.getItem('lumafit_theme');
      if (stored === 'dark') return true;
      if (stored === 'light') return false;
    } catch (e) {}
    return document.body.classList.contains('dark');
  });

  useEffect(() => {
    // keep body classes in sync and persist preference
    document.body.classList.toggle('dark', !!dark);
    document.body.classList.toggle('light', !dark);
    try {
      localStorage.setItem('lumafit_theme', dark ? 'dark' : 'light');
    } catch (e) {}
    // debug logging to help trace toggle issues
    // eslint-disable-next-line no-console
    console.debug('[ThemeContext] theme changed ->', dark ? 'dark' : 'light');
  }, [dark]);

  const toggleTheme = () => {
    // eslint-disable-next-line no-console
    console.debug('[ThemeContext] toggleTheme called (before set)');
    setDark(d => {
      // eslint-disable-next-line no-console
      console.debug('[ThemeContext] computing new theme from', d, '->', !d);
      return !d;
    });
  };
  const setDarkMode = (val) => {
    if (typeof val === 'boolean') setDark(val);
    else setDark(d => !d);
  };

  return (
    <Ctx.Provider value={{ dark, toggleTheme, setDarkMode }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  return useContext(Ctx);
}