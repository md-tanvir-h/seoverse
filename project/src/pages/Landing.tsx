import { useEffect, useRef, useState } from 'react';
import {
  TrendingUp, Link2, FileText, CalendarDays, Clock, DollarSign, Check, ChevronDown,
  Menu, X, Moon, Sun, Glasses, Globe, ArrowRight, Play, Sparkles, ShieldCheck, Zap,
  Facebook, Twitter, Linkedin, Youtube, Search, Bell, BarChart3, Trophy,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { LineChart, BarChart, Donut, Badge, Spark } from '@/components/ui';

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, cls: shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8' };
}

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const { ref, cls } = useReveal();
  return (
    <div ref={ref} className={`transition-all duration-700 ease-out ${cls} ${className}`}>
      {children}
    </div>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 64 64">
        <defs><linearGradient id="lg-main" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b76f4" /><stop offset="1" stopColor="#00c979" /></linearGradient></defs>
        <rect width="64" height="64" rx="16" fill="url(#lg-main)" />
        <circle cx="32" cy="26" r="13" fill="none" stroke="#fff" strokeWidth="4.5" />
        <path d="M22 36 L14 50" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M26 27 l4 4 l8 -9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-display font-bold text-xl tracking-tight">SEOverse</span>
    </span>
  );
}

export function ThemeLangSwitch() {
  const { theme, setTheme, lang, setLang } = useApp();
  const themes: Array<[typeof Moon, string, 'dark' | 'light' | 'comfort']> = [
    [Moon, 'Dark', 'dark'], [Sun, 'Light', 'light'], [Glasses, 'Comfort', 'comfort'],
  ];
  return (
    <div className="flex items-center gap-2">
      <div className="flex rounded-full border border-black/10 dark:border-white/15 p-0.5 bg-white/50 dark:bg-white/5 comfort:bg-white/40">
        {themes.map(([Icon, name, val]) => (
          <button key={val} title={name} onClick={() => setTheme(val)}
            className={`p-1.5 rounded-full transition-all ${theme === val ? 'bg-primary-500 text-white shadow' : 'opacity-50 hover:opacity-100'}`}>
            <Icon size={14} />
          </button>
        ))}
      </div>
      <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
        className="flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
        <Globe size={14} />{lang === 'en' ? 'EN' : 'বাং'}
      </button>
    </div>
  );
}

/* ============ Fake dashboard preview (used in hero + preview section) ============ */
export function DashboardMockup() {
  const { t } = useApp();
  const rankData = [14, 13, 13, 11, 12, 10, 9, 9, 8, 7, 7, 5];
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];
  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 comfort:border-black/10 bg-white dark:bg-slate-900 comfort:bg-comfort-card shadow-2xl overflow-hidden text-left">
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-black/5 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 comfort:bg-white/30">
        <span className="w-3 h-3 rounded-full bg-red-400" /><span className="w-3 h-3 rounded-full bg-amber-400" /><span className="w-3 h-3 rounded-full bg-green-400" />
        <span className="ml-3 text-xs opacity-50">seoverse.app/dashboard</span>
      </div>
      <div className="grid grid-cols-12">
        <div className="col-span-2 sm:col-span-1 border-r border-black/5 dark:border-white/10 p-3 flex sm:flex-col items-center gap-3 sm:gap-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold">S</div>
          {[BarChart3, Search, Link2, FileText, CalendarDays, Bell].map((I, i) => (
            <div key={i} className={`w-8 h-8 rounded-lg flex items-center justify-center ${i === 0 ? 'bg-primary-500/15 text-primary-500' : 'opacity-40'}`}><I size={15} /></div>
          ))}
        </div>
        <div className="col-span-10 sm:col-span-11 p-4 sm:p-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { l: t('ov.trackedKw'), v: '1,284', d: '+12%', c: '#5b76f4' },
              { l: t('kw.pos'), v: '#4.6', d: '▲ 1.8', c: '#00c979' },
              { l: t('nav.backlinks'), v: '312', d: '+18', c: '#f59e0b' },
              { l: t('ov.revenue'), v: '৳1.2L', d: '+8%', c: '#8b5cf6' },
            ].map((s, i) => (
              <div key={i} className="rounded-xl border border-black/5 dark:border-white/10 p-3">
                <div className="text-[10px] opacity-50 uppercase tracking-wide">{s.l}</div>
                <div className="text-lg font-bold font-display mt-0.5">{s.v}</div>
                <div className="text-[10px] font-semibold" style={{ color: s.c }}>{s.d}</div>
              </div>
            ))}
          </div>
          <div className="grid lg:grid-cols-5 gap-3 mt-3">
            <div className="lg:col-span-3 rounded-xl border border-black/5 dark:border-white/10 p-3">
              <div className="text-xs font-semibold mb-1">{t('ov.rankTrend')}</div>
              <LineChart data={rankData} labels={months} height={130} invert />
            </div>
            <div className="lg:col-span-2 rounded-xl border border-black/5 dark:border-white/10 p-3 flex flex-col gap-2">
              <div className="text-xs font-semibold">{t('ov.backlinks')}</div>
              <div className="flex items-center gap-3">
                <Donut value={87} size={72} />
                <div className="text-[11px] space-y-1">
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-accent-500" /> 214 live</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary-500" /> 72 new</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400" /> 26 lost</div>
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-black/5 dark:border-white/10 p-3 mt-3 hidden sm:block">
            <div className="text-xs font-semibold mb-2">{t('kw.title')}</div>
            {[['bangladesh tour package', 2, 5], ['sundarban tour 3 days', 1, 4], ['cox\u2019s bazar hotel booking', 4, 3]].map(([k, p, prev], i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-black/5 dark:border-white/5 last:border-0 text-xs">
                <span className="opacity-80">{k as string}</span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold">#{p as number}</span>
                  <Badge tone={(p as number) < (prev as number) ? 'green' : 'red'}>{(p as number) < (prev as number) ? '▲' : '▼'} {Math.abs((prev as number) - (p as number))}</Badge>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ Landing page ============ */
export default function Landing({ onEnter }: { onEnter: () => void }) {
  const { t, lang } = useApp();
  const [menu, setMenu] = useState(false);
  const [faq, setFaq] = useState<number | null>(0);
  const go = (id: string) => { setMenu(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

  const features = [
    { icon: TrendingUp, t: t('feat1.t'), d: t('feat1.d'), c: '#5b76f4' },
    { icon: Link2, t: t('feat2.t'), d: t('feat2.d'), c: '#00c979' },
    { icon: FileText, t: t('feat3.t'), d: t('feat3.d'), c: '#f59e0b' },
    { icon: CalendarDays, t: t('feat4.t'), d: t('feat4.d'), c: '#8b5cf6' },
    { icon: Clock, t: t('feat5.t'), d: t('feat5.d'), c: '#ec4899' },
    { icon: DollarSign, t: t('feat6.t'), d: t('feat6.d'), c: '#14b8a6' },
  ];

  const plans = [
    { n: t('plan1.n'), d: t('plan1.d'), p: 29, f: ['5 clients', '500 keywords', 'PDF reports', 'Email support'], pop: false },
    { n: t('plan2.n'), d: t('plan2.d'), p: 79, f: ['25 clients', '5,000 keywords', 'Backlink monitor', 'CSV + PDF export', 'Priority support'], pop: true },
    { n: t('plan3.n'), d: t('plan3.d'), p: 199, f: ['Unlimited clients', 'Unlimited keywords', 'White-label reports', 'API access', 'Dedicated manager'], pop: false },
  ];

  const testis = [
    { q: 'We replaced 4 tools with SEOverse. Client reporting went from a full day to ten minutes.', n: 'Arif Chowdhury', r: 'Founder, RankWise Agency', c: '#5b76f4' },
    { q: 'The per-client dashboard is a game changer. Every account manager sees exactly what their client sees.', n: 'Maria Santos', r: 'Ops Director, NovaSEO', c: '#00c979' },
    { q: 'Backlink spam alerts alone saved two client sites from penalties. Worth every penny.', n: 'Jamal Khandaker', r: 'SEO Lead, ClickMonger', c: '#f59e0b' },
  ];

  const faqs = [[t('faq1.q'), t('faq1.a')], [t('faq2.q'), t('faq2.a')], [t('faq3.q'), t('faq3.a')], [t('faq4.q'), t('faq4.a')]];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 comfort:bg-comfort-bg comfort:text-comfort-ink">
      {/* NAV */}
      <header className="fixed top-0 inset-x-0 z-40 backdrop-blur-lg bg-slate-50/80 dark:bg-slate-950/70 comfort:bg-comfort-bg/80 border-b border-black/5 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Logo /></button>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {[['features', t('nav.features')], ['pricing', t('nav.pricing')], ['demo', t('nav.demo')], ['faq', 'FAQ']].map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className="opacity-70 hover:opacity-100 hover:text-primary-500 transition-all">{l}</button>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-3">
            <ThemeLangSwitch />
            <button onClick={onEnter} className="text-sm font-medium opacity-75 hover:opacity-100 transition-opacity">{t('nav.login')}</button>
            <button onClick={onEnter} className="rounded-full bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5">
              {t('nav.trial')}
            </button>
          </div>
          <button className="md:hidden p-2" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
        {menu && (
          <div className="md:hidden border-t border-black/5 dark:border-white/10 bg-slate-50 dark:bg-slate-950 comfort:bg-comfort-bg px-4 py-4 flex flex-col gap-3">
            {[['features', t('nav.features')], ['pricing', t('nav.pricing')], ['demo', t('nav.demo')]].map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className="text-left py-1.5">{l}</button>
            ))}
            <div className="flex items-center justify-between py-2"><ThemeLangSwitch /></div>
            <button onClick={onEnter} className="rounded-full bg-primary-600 text-white font-semibold py-2.5">{t('nav.trial')}</button>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative pt-28 pb-16 px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-primary-500/20 blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 rounded-full bg-accent-500/15 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 dark:border-white/15 px-4 py-1.5 text-xs font-medium mb-6 animate-fade-up">
            <Sparkles size={14} className="text-accent-500" />{t('hero.badge')}
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.15] max-w-3xl mx-auto animate-fade-up">
            {t('hero.title1')}{' '}<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-accent-500">{t('hero.hl')}</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg opacity-60 max-w-2xl mx-auto animate-fade-up">{t('hero.sub')}</p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-up">
            <button onClick={onEnter} className="w-full sm:w-auto rounded-full bg-primary-600 hover:bg-primary-500 text-white font-semibold px-7 py-3.5 shadow-xl shadow-primary-600/30 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2">
              {t('hero.cta1')}<ArrowRight size={17} />
            </button>
            <button onClick={() => go('demo')} className="w-full sm:w-auto rounded-full border border-black/15 dark:border-white/20 font-semibold px-7 py-3.5 hover:bg-black/5 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2">
              <Play size={16} />{t('hero.cta2')}
            </button>
          </div>
          <Reveal className="mt-14">
            <div className="max-w-5xl mx-auto animate-float"><DashboardMockup /></div>
          </Reveal>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="py-10 border-y border-black/5 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-center text-xs uppercase tracking-widest opacity-40 mb-6">{t('trust')}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-40">
            {['RankWise', 'NovaSEO', 'ClickMonger', 'SERPly', 'OptiRank', 'MetaMorph'].map((n) => (
              <span key={n} className="font-display font-bold text-lg">{n}</span>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('feat.title')}</h2>
            <p className="opacity-60 mt-3">{t('feat.sub')}</p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <Reveal key={i}>
                <div className="group h-full rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ background: `${f.c}1a`, color: f.c }}>
                    <f.icon size={22} />
                  </div>
                  <h3 className="font-display font-semibold text-lg">{f.t}</h3>
                  <p className="text-sm opacity-60 mt-2 leading-relaxed">{f.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW */}
      <section id="demo" className="py-20 px-4 sm:px-6 bg-gradient-to-b from-transparent via-primary-500/5 to-transparent">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('preview.title')}</h2>
            <p className="opacity-60 mt-3">{t('preview.sub')}</p>
          </Reveal>
          <Reveal><DashboardMockup /></Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('how.title')}</h2>
            <p className="opacity-60 mt-3">{t('how.sub')}</p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-10 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-primary-500/40 via-accent-500/40 to-primary-500/40" />
            {[{ i: 1, t: t('how1.t'), d: t('how1.d') }, { i: 2, t: t('how2.t'), d: t('how2.d') }, { i: 3, t: t('how3.t'), d: t('how3.d') }].map((s, i) => (
              <Reveal key={i}>
                <div className="relative text-center px-4">
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 text-white flex items-center justify-center text-2xl font-bold font-display shadow-xl shadow-primary-600/25 relative z-10">{s.i}</div>
                  <h3 className="font-display font-semibold text-lg mt-5">{s.t}</h3>
                  <p className="text-sm opacity-60 mt-2">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { v: '10K+', l: t('stats.kw'), c: '#5b76f4' },
            { v: '100+', l: t('stats.clients'), c: '#00c979' },
            { v: '64%', l: t('stats.up'), c: '#f59e0b' },
            { v: '99.9%', l: t('stats.up2'), c: '#8b5cf6' },
          ].map((s, i) => (
            <Reveal key={i}>
              <div className="text-center rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-8 hover:shadow-lg transition-shadow">
                <div className="text-4xl font-bold font-display" style={{ color: s.c }}>{s.v}</div>
                <div className="text-sm opacity-60 mt-2">{s.l}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('pricing.title')}</h2>
            <p className="opacity-60 mt-3">{t('pricing.sub')}</p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {plans.map((p, i) => (
              <Reveal key={i} className="h-full">
                <div className={`relative h-full rounded-2xl border p-7 flex flex-col transition-all hover:-translate-y-1 hover:shadow-2xl ${p.pop ? 'border-primary-500 bg-primary-500/5 shadow-xl shadow-primary-600/10' : 'border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card'}`}>
                  {p.pop && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-600 text-white text-xs font-semibold px-3 py-1">{t('plan2.b')}</span>}
                  <h3 className="font-display font-semibold text-xl">{p.n}</h3>
                  <p className="text-sm opacity-60 mt-1">{p.d}</p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-bold font-display">${p.p}</span>
                    <span className="opacity-50 text-sm">{t('mo')}</span>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-sm flex-1">
                    {p.f.map((f) => (
                      <li key={f} className="flex items-center gap-2"><Check size={15} className="text-accent-500 shrink-0" />{f}</li>
                    ))}
                  </ul>
                  <button onClick={onEnter} className={`mt-7 rounded-full py-3 font-semibold transition-all hover:-translate-y-0.5 ${p.pop ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/30' : 'border border-black/15 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/10'}`}>
                    {t('cta.pick')}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('testi.title')}</h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-6">
            {testis.map((tt, i) => (
              <Reveal key={i}>
                <div className="h-full rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-6 hover:shadow-lg transition-shadow">
                  <div className="flex gap-1 mb-4">{[...Array(5)].map((_, s) => <Trophy key={s} size={14} className="text-amber-400 fill-amber-400" />)}</div>
                  <p className="text-sm leading-relaxed">“{tt.q}”</p>
                  <div className="flex items-center gap-3 mt-5">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: tt.c }}>{tt.n[0]}</div>
                    <div><div className="text-sm font-semibold">{tt.n}</div><div className="text-xs opacity-50">{tt.r}</div></div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('faq.title')}</h2>
          </Reveal>
          <div className="space-y-3">
            {faqs.map(([q, a], i) => (
              <Reveal key={i}>
                <div className="rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card overflow-hidden">
                  <button onClick={() => setFaq(faq === i ? null : i)} className="w-full flex items-center justify-between px-5 py-4 text-left font-medium">
                    {q}<ChevronDown size={18} className={`shrink-0 transition-transform duration-300 ${faq === i ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${faq === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden"><p className="px-5 pb-4 text-sm opacity-60 leading-relaxed">{a}</p></div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 px-4 sm:px-6">
        <Reveal className="max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-600 text-white p-10 sm:p-16 text-center">
            <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
            <div className="relative">
              <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('finalcta.t')}</h2>
              <p className="mt-3 opacity-80">{t('finalcta.s')}</p>
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <button onClick={onEnter} className="rounded-full bg-white text-primary-700 font-semibold px-8 py-3.5 hover:scale-[1.03] transition-transform shadow-xl">{t('nav.trial')}</button>
                <button onClick={() => go('demo')} className="rounded-full border border-white/40 px-8 py-3.5 font-semibold hover:bg-white/10 transition-colors">{t('hero.cta2')}</button>
              </div>
              <p className="mt-6 text-xs opacity-70 inline-flex items-center gap-1.5"><ShieldCheck size={14} /> No credit card required · 14-day free trial</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-black/5 dark:border-white/10 py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Logo />
            <p className="text-sm opacity-50 mt-3">{t('footer.tag')}</p>
            <div className="flex gap-3 mt-4">
              {[Facebook, Twitter, Linkedin, Youtube].map((I, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg border border-black/10 dark:border-white/15 flex items-center justify-center opacity-60 hover:opacity-100 hover:text-primary-500 transition-all"><I size={16} /></a>
              ))}
            </div>
          </div>
          {[
            [t('footer.product'), ['Features', 'Pricing', 'Demo', 'Changelog']],
            [t('footer.company'), ['About', 'Blog', 'Careers', 'Contact']],
            [t('footer.legal'), ['Privacy', 'Terms', 'Cookies']],
          ].map(([h, links], i) => (
            <div key={i}>
              <h4 className="font-semibold text-sm mb-3">{h as string}</h4>
              <ul className="space-y-2 text-sm opacity-50">
                {(links as string[]).map((l) => <li key={l}><a href="#" className="hover:opacity-100 hover:text-primary-500 transition-all">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-black/5 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-40">
          <span>© {new Date().getFullYear()} SEOverse. All rights reserved.</span>
          <span className="flex items-center gap-1.5"><Zap size={12} /> Built for agencies that hate juggling tools.</span>
        </div>
      </footer>
    </div>
  );
}

/* Small helper re-export used by dashboard */
export { BarChart, Spark };
