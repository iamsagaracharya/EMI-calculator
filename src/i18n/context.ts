import { createContext, useContext } from 'react';
import { DICTIONARIES, type Dict, type Lang } from './dictionary';

export interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
}

export const I18nContext = createContext<I18nValue>({ lang: 'en', setLang: () => {}, t: DICTIONARIES.en });

/** Current language and its strings. Defaults to English outside the provider (e.g. tests). */
export const useI18n = () => useContext(I18nContext);

export type Theme = 'light' | 'dark';

export interface ThemeValue {
  theme: Theme;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeValue>({ theme: 'light', toggleTheme: () => {} });

export const useTheme = () => useContext(ThemeContext);

export const STORAGE_KEYS = { lang: 'emi-nepal-lang', theme: 'emi-nepal-theme' } as const;

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode / blocked storage: preference just isn't remembered */
  }
}
