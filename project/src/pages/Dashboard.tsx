import { useState, useEffect, createContext, useContext } from 'react';
import {
  LayoutDashboard, Users, Search, Link2, FileText, CalendarDays, CheckSquare,
  StickyNote, Wallet, Database, LogOut, Bell, Menu, X, Moon, Sun, Glasses, Globe, ChevronDown,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { Logo } from '@/pages/Landing';
import { supabase } from '@/lib/supabase';
import type { Notification } from '@/lib/types';

export type PageId = 'overview' | 'clients' | 'keywords' | 'backlinks' | 'audits' | 'calendar' | 'tasks' | 'notes' | 'finance' | 'data';

interface DashCtx { page: PageId; setPage: (p: PageId) => void; globalSearch: string; setGlobalSearch: (s: string) => void; clientId: string; setClientId: (c: string) => void }
const Ctx = createContext<DashCtx>(null as never);
export const useDash = () => useContext(Ctx);

const NAV: Array<{ id: PageId; icon: typeof LayoutDashboard; key: string }> = [
  { id: 'overview', icon: LayoutDashboard, key: 'nav.overview' },
  { id: 'clients', icon: Users, key: 'nav.clients' },
  { id: 'keywords', icon: Search, key: 'nav.keywords' },
  { id: 'backlinks', icon: Link2, key: 'nav.backlinks' },
  { id: 'audits', icon: FileText, key: 'nav.audits' },
  { id: 'calendar', icon: CalendarDays, key: 'nav.calendar' },
  { id: 'tasks', icon: CheckSquare, key: 'nav.tasks' },
  { id: 'notes', icon: StickyNote, key: 'nav.notes' },
  { id: 'finance', icon: Wallet, key: 'nav.finance' },
  { id: 'data', icon: Database, key: 'nav.data' },
];

function NotificationBell() {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);

  const load = async () => {
    const res = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(20);
    if (!res.error) setItems((res.data ?? []) as Notification[]);
  };
  useEffect(() => { load(); }, []);
  const toggle = () => { setOpen(!open); if (!open) load(); };

  const markAll = async () => {
    await supabase.from('notifications').update({ read: true }).eq('read', false);
    load();
  };

  const unread = items.filter((n) => !n.read).length;
  return (
    <div className="relative">
      <button onClick={toggle} className="relative w-9 h-9 rounded-lg border border-black/10 dark:border-white/15 comfort:border-black/15 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
        <Bell size={16} />
        {unread > 0 && <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{unread}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 z-50 rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-slate-900 comfort:bg-comfort-card shadow-2xl overflow-hidden animate-fade-up">
            <div className="flex items-center justify-between px-4 py-3 border-b border-black/5 dark:border-white/10">
              <span className="font-semibold text-sm">{t('top.notifs')}</span>
              {unread > 0 && <button onClick={markAll} className="text-xs text-primary-500 hover:underline">{t('top.markread')}</button>}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 && <p className="text-center text-sm opacity-50 py-8">{t('top.nonotif')}</p>}
              {items.map((n) => (
                <div key={n.id} className={`px-4 py-3 border-b border-black/5 dark:border-white/5 last:border-0 ${!n.read ? 'bg-primary-500/5' : ''}`}>
                  <div className="flex items-start gap-2">
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.type === 'task' ? 'bg-amber-500' : n.type === 'payment' ? 'bg-accent-500' : 'bg-primary-500'}`} />
                    <div>
                      <p className="text-sm font-medium">{n.title}</p>
                      {n.body && <p className="text-xs opacity-60 mt-0.5">{n.body}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ProfileMenu() {
  const { t, lang, setLang } = useApp();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('you@agency.com');
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user?.email) setEmail(data.user.email); });
  }, []);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full border border-black/10 dark:border-white/15 comfort:border-black/15 pl-1 pr-2.5 py-1 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
        <span className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 text-white text-xs font-bold flex items-center justify-center">A</span>
        <ChevronDown size={14} className="opacity-50" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-52 z-50 rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-slate-900 comfort:bg-comfort-card shadow-2xl p-2 animate-fade-up">
            <div className="px-3 py-2 border-b border-black/5 dark:border-white/10 mb-1">
              <p className="text-sm font-semibold truncate">{email}</p>
            </div>
            <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
              <Globe size={15} />{t('top.lang')}: {lang === 'en' ? 'English' : 'বাংলা'}
            </button>
            <button onClick={() => supabase.auth.signOut()} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-500/10 transition-colors">
              <LogOut size={15} />{t('nav.logout')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Dashboard({ children }: { children: React.ReactNode }) {
  const { t, theme, setTheme, lang, setLang } = useApp();
  const [page, setPage] = useState<PageId>('overview');
  const [globalSearch, setGlobalSearch] = useState('');
  const [clientId, setClientId] = useState('all');
  const [sidebar, setSidebar] = useState(false);

  const ctx: DashCtx = { page, setPage, globalSearch, setGlobalSearch, clientId, setClientId };

  const themes: Array<[typeof Moon, string, 'dark' | 'light' | 'comfort']> = [[Moon, 'Dark', 'dark'], [Sun, 'Light', 'light'], [Glasses, 'Comfort', 'comfort']];

  const nav = (
    <nav className="flex flex-col gap-1 p-3 flex-1 overflow-y-auto">
      {NAV.map((n) => (
        <button key={n.id} onClick={() => { setPage(n.id); setSidebar(false); }}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${page === n.id
            ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
            : 'opacity-65 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10'}`}>
          <n.icon size={17} />{t(n.key)}
        </button>
      ))}
    </nav>
  );

  return (
    <Ctx.Provider value={ctx}>
      <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 comfort:bg-comfort-bg comfort:text-comfort-ink flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-black/5 dark:border-white/10 bg-white dark:bg-slate-900 comfort:bg-comfort-card">
          <div className="h-16 flex items-center px-5 border-b border-black/5 dark:border-white/10"><Logo size={28} /></div>
          {nav}
          <div className="p-3 border-t border-black/5 dark:border-white/10">
            <button onClick={() => supabase.auth.signOut()} className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors">
              <LogOut size={17} />{t('nav.logout')}
            </button>
          </div>
        </aside>

        {/* Mobile sidebar */}
        {sidebar && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setSidebar(false)} />
            <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-slate-900 comfort:bg-comfort-card flex flex-col animate-fade-up">
              <div className="h-16 flex items-center justify-between px-5 border-b border-black/5 dark:border-white/10">
                <Logo size={28} />
                <button onClick={() => setSidebar(false)}><X size={20} /></button>
              </div>
              {nav}
            </aside>
          </div>
        )}

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 h-16 flex items-center gap-3 px-4 sm:px-6 border-b border-black/5 dark:border-white/10 bg-slate-100/80 dark:bg-slate-950/70 comfort:bg-comfort-bg/80 backdrop-blur-lg">
            <button className="lg:hidden p-2" onClick={() => setSidebar(true)}><Menu size={20} /></button>
            <div className="relative flex-1 max-w-md">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
              <input value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} placeholder={t('top.search')}
                className="w-full rounded-xl border border-black/10 dark:border-white/15 comfort:border-black/15 bg-white/70 dark:bg-white/5 comfort:bg-white/40 pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500/50" />
            </div>
            <div className="flex-1" />
            <div className="hidden sm:flex rounded-full border border-black/10 dark:border-white/15 comfort:border-black/15 p-0.5">
              {themes.map(([Icon, name, val]) => (
                <button key={val} title={name} onClick={() => setTheme(val)}
                  className={`p-1.5 rounded-full transition-all ${theme === val ? 'bg-primary-500 text-white shadow' : 'opacity-50 hover:opacity-100'}`}>
                  <Icon size={13} />
                </button>
              ))}
            </div>
            <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} title={t('top.lang')}
              className="rounded-lg border border-black/10 dark:border-white/15 comfort:border-black/15 px-2.5 h-9 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center gap-1.5">
              <Globe size={14} />{lang === 'en' ? 'EN' : 'বাং'}
            </button>
            <NotificationBell />
            <ProfileMenu />
          </header>
          <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">{children}</main>
        </div>
      </div>
    </Ctx.Provider>
  );
}
