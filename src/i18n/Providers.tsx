import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DICTIONARIES, type Lang } from './dictionary';
import { I18nContext, STORAGE_KEYS, ThemeContext, readStorage, writeStorage, type Theme } from './context';

function initialLang(): Lang {
  return readStorage(STORAGE_KEYS.lang) === 'ne' ? 'ne' : 'en';
}

function initialTheme(): Theme {
  // index.html sets data-theme before first paint (saved choice, else system preference).
  const fromDom = document.documentElement.dataset.theme;
  if (fromDom === 'dark' || fromDom === 'light') return fromDom;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Language + theme preferences, remembered in this browser only. */
export function AppProviders({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0B1220' : '#12335B');
  }, [theme]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    writeStorage(STORAGE_KEYS.lang, l);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      writeStorage(STORAGE_KEYS.theme, next);
      return next;
    });
  }, []);

  const i18n = useMemo(() => ({ lang, setLang, t: DICTIONARIES[lang] }), [lang, setLang]);
  const themeValue = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return (
    <I18nContext.Provider value={i18n}>
      <ThemeContext.Provider value={themeValue}>{children}</ThemeContext.Provider>
    </I18nContext.Provider>
  );
}
