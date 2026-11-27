import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Lang, Theme } from './types';
import { translate } from './i18n';

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  theme: Theme;
  setTheme: (th: Theme) => void;
}

const Ctx = createContext<AppState>({
  lang: 'en', setLang: () => {}, t: (k) => k, theme: 'dark', setTheme: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('seo-lang') as Lang) || 'en');
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem('seo-theme') as Theme) || 'dark');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.toggle('comfort', theme === 'comfort');
    if (theme === 'dark') root.classList.add('dark');
    localStorage.setItem('seo-theme', theme);
  }, [theme]);

  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('seo-lang', l); };
  const setTheme = (th: Theme) => setThemeState(th);
  const t = (key: string) => translate(lang, key);

  return <Ctx.Provider value={{ lang, setLang, t, theme, setTheme }}>{children}</Ctx.Provider>;
}

export function useApp() {
  return useContext(Ctx);
}
