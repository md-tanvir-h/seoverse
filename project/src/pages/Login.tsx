import { useState } from 'react';
import { Loader2, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { Logo, ThemeLangSwitch } from '@/pages/Landing';
import { useAuth } from '@/lib/auth';

export default function Login({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useApp();
  const { signIn, signUp, demoSignIn, demoEmail, demoPass } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const res = mode === 'in' ? await signIn(email, pass) : await signUp(email, pass);
      if (res.error) throw new Error(res.error.message);
      onSuccess();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Something went wrong');
    } finally { setBusy(false); }
  };

  const demo = async () => {
    setErr(''); setBusy(true);
    try { await demoSignIn(); onSuccess(); }
    catch (ex) { setErr(ex instanceof Error ? ex.message : 'Demo login failed'); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 comfort:bg-comfort-bg comfort:text-comfort-ink relative overflow-hidden">
      <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-primary-500/20 blur-3xl" />
      <div className="absolute -bottom-32 right-1/4 w-96 h-96 rounded-full bg-accent-500/15 blur-3xl" />
      <div className="absolute top-4 right-4 z-10"><ThemeLangSwitch /></div>
      <div className="relative w-full max-w-md rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-8 shadow-2xl animate-fade-up">
        <div className="flex justify-center mb-6"><Logo size={40} /></div>
        <h1 className="font-display text-2xl font-bold text-center">{t('auth.welcome')}</h1>
        <p className="text-sm opacity-60 text-center mt-1">{t('auth.sub')}</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          {mode === 'up' && (
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={t('auth.name')}
                className="w-full rounded-xl border border-black/10 dark:border-white/15 comfort:border-black/15 bg-white/60 dark:bg-white/5 comfort:bg-white/40 pl-10 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/50" />
            </div>
          )}
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth.email')}
              className="w-full rounded-xl border border-black/10 dark:border-white/15 comfort:border-black/15 bg-white/60 dark:bg-white/5 comfort:bg-white/40 pl-10 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/50" />
          </div>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
            <input required type="password" minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} placeholder={t('auth.pass')}
              className="w-full rounded-xl border border-black/10 dark:border-white/15 comfort:border-black/15 bg-white/60 dark:bg-white/5 comfort:bg-white/40 pl-10 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/50" />
          </div>
          {err && <p className="text-sm text-red-500 bg-red-500/10 rounded-lg px-3 py-2">{err}</p>}
          <button disabled={busy} type="submit"
            className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 disabled:opacity-50 shadow-lg shadow-primary-600/25">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <>{mode === 'in' ? t('auth.signin') : t('auth.create')}<ArrowRight size={16} /></>}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <span className="flex-1 h-px bg-black/10 dark:bg-white/10" /><span className="text-xs opacity-40">or</span><span className="flex-1 h-px bg-black/10 dark:bg-white/10" />
        </div>
        <button onClick={demo} disabled={busy}
          className="w-full rounded-xl border border-accent-500/40 bg-accent-500/10 text-accent-600 dark:text-accent-400 font-semibold py-3 hover:bg-accent-500/20 transition-colors flex items-center justify-center gap-2">
          <ArrowRight size={16} /> Enter Demo Workspace
        </button>
        <p className="text-center text-xs opacity-40 mt-3">{t('auth.demo')}</p>

        <p className="text-center text-sm mt-6">
          <button onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(''); }} className="text-primary-500 hover:underline font-medium">
            {mode === 'in' ? `${t('auth.noacc')} ${t('auth.signup')}` : `${t('auth.haveacc')} ${t('auth.signin')}`}
          </button>
        </p>
        <p className="sr-only">{demoEmail} {demoPass}</p>
      </div>
    </div>
  );
}
