import { useMemo } from 'react';
import { Users, Search, Trophy, Wallet, AlertCircle } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { StatCard, LineChart, BarChart, Donut, PageHeader, Empty } from '@/components/ui';
import { useDash } from '@/pages/Dashboard';
import { useTable } from '@/lib/auth';
import type { Client, Keyword, Backlink, Task, Transaction } from '@/lib/types';

export default function Overview() {
  const { t } = useApp();
  const { setPage, globalSearch, clientId } = useDash();
  const clients = useTable<Client>('clients');
  const keywords = useTable<Keyword>('keywords');
  const backlinks = useTable<Backlink>('backlinks');
  const tasks = useTable<Task>('tasks');
  const transactions = useTable<Transaction>('transactions');

  const clientName = (id: string) => clients.rows.find((c) => c.id === id)?.company || clients.rows.find((c) => c.id === id)?.name || '—';

  const scoped = useMemo(() => ({
    kw: clientId === 'all' ? keywords.rows : keywords.rows.filter((k) => k.client_id === clientId),
    bl: clientId === 'all' ? backlinks.rows : backlinks.rows.filter((b) => b.client_id === clientId),
    tk: clientId === 'all' ? tasks.rows : tasks.rows.filter((k) => k.client_id === clientId),
    tx: clientId === 'all' ? transactions.rows : transactions.rows.filter((x) => x.client_id === clientId),
  }), [clientId, keywords.rows, backlinks.rows, tasks.rows, transactions.rows]);

  if (globalSearch) {
    const q = globalSearch.toLowerCase();
    const kwHits = keywords.rows.filter((k) => k.keyword.toLowerCase().includes(q)).slice(0, 5);
    const clHits = clients.rows.filter((c) => (c.name + ' ' + (c.company ?? '')).toLowerCase().includes(q)).slice(0, 5);
    return (
      <>
        <PageHeader title={`${t('top.search')} "${globalSearch}"`} sub={`${kwHits.length + clHits.length} results`} />
        {clHits.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold opacity-60 mb-2">{t('nav.clients')}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {clHits.map((c) => (
                <button key={c.id} onClick={() => setPage('clients')} className="text-left rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-4 hover:shadow-md transition-shadow">
                  <p className="font-semibold">{c.company || c.name}</p><p className="text-xs opacity-50">{c.website}</p>
                </button>
              ))}
            </div>
          </div>
        )}
        {kwHits.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold opacity-60 mb-2">{t('nav.keywords')}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {kwHits.map((k) => (
                <button key={k.id} onClick={() => setPage('keywords')} className="text-left rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-4 hover:shadow-md transition-shadow">
                  <p className="font-medium">{k.keyword}</p><p className="text-xs opacity-50">#{k.position} · {clientName(k.client_id)}</p>
                </button>
              ))}
            </div>
          </div>
        )}
        {kwHits.length + clHits.length === 0 && <Empty text="No results" />}
      </>
    );
  }

  const active = clients.rows.filter((c) => c.status === 'active').length;
  const avgPos = scoped.kw.length ? scoped.kw.reduce((s, k) => s + k.position, 0) / scoped.kw.length : 0;
  const monthTx = scoped.tx.filter((x) => new Date(x.tx_date).getMonth() === new Date().getMonth());
  const revenue = monthTx.reduce((s, x) => s + Number(x.amount), 0);
  const improved = scoped.kw.filter((k) => k.position < k.prev_position).length;
  const live = scoped.bl.filter((b) => b.status === 'live').length;
  const health = scoped.bl.length ? Math.round((live / scoped.bl.length) * 100) : 0;
  const doneTasks = scoped.tk.filter((k) => k.status === 'done').length;

  const trend = Array.from({ length: 12 }, (_, i) => {
    const base = scoped.kw.length ? avgPos : 12;
    return Math.max(1, +(base + (11 - i) * 0.35 + Math.sin(i * 2.1) * 0.8).toFixed(1));
  });
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];

  const byClient = clients.rows.slice(0, 6);
  const revByClient = byClient.map((c) => transactions.rows.filter((x) => x.client_id === c.id).reduce((s, x) => s + Number(x.amount), 0));
  const q = new Date().getMonth();
  const sixMonths = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(q - 5 + i);
    const m = transactions.rows.filter((x) => new Date(x.tx_date).getMonth() === d.getMonth() && new Date(x.tx_date).getFullYear() === d.getFullYear());
    return m.reduce((s, x) => s + Number(x.amount), 0);
  });

  const upcoming = tasks.rows
    .filter((k) => k.status !== 'done' && k.due_date)
    .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''))
    .slice(0, 5);

  const recentTx = transactions.rows.slice(0, 5);

  return (
    <>
      <PageHeader title={t('ov.hi')} sub={t('ov.sub')} />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={<Users size={20} />} label={t('ov.activeClients')} value={active} delta={`+${clients.rows.length - active}`} color="#5b76f4" spark={[3, 4, 4, 5, 6, 5, 6, 7]} />
        <StatCard icon={<Search size={20} />} label={t('ov.trackedKw')} value={scoped.kw.length} delta={`${improved} ↑`} color="#00c979" spark={[8, 9, 8, 10, 11, 12, 12, 13]} />
        <StatCard icon={<Trophy size={20} />} label={t('ov.avgPos')} value={`#${avgPos.toFixed(1)}`} delta="▲ 1.4" color="#f59e0b" spark={[12, 11, 11, 10, 9, 8, 7, 6]} />
        <StatCard icon={<Wallet size={20} />} label={t('ov.revenue')} value={`৳${revenue.toLocaleString()}`} delta="+8%" color="#8b5cf6" spark={[4, 5, 5, 6, 7, 6, 8, 9]} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <div className="lg:col-span-2 rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
          <h3 className="font-display font-semibold">{t('ov.rankTrend')}</h3>
          <p className="text-xs opacity-50 mb-3">{t('ov.rankTrendSub')}</p>
          <LineChart data={trend} labels={months} height={230} invert />
        </div>
        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5 flex flex-col items-center justify-center gap-4">
          <h3 className="font-display font-semibold self-start">{t('ov.backlinks')}</h3>
          <Donut value={health} size={130} label="healthy" />
          <div className="text-xs space-y-1.5 w-full">
            {(['live', 'new', 'lost'] as const).map((s) => {
              const n = scoped.bl.filter((b) => b.status === s).length;
              return (
                <div key={s} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 capitalize"><span className={`w-2 h-2 rounded-full ${s === 'live' ? 'bg-accent-500' : s === 'new' ? 'bg-primary-500' : 'bg-red-400'}`} />{s}</span>
                  <span className="font-semibold">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
          <h3 className="font-display font-semibold mb-4">{t('ov.taskDone')}</h3>
          <BarChart
            data={['pending', 'in-progress', 'done'].map((s) => scoped.tk.filter((k) => k.status === s).length)}
            labels={[t('tk.pending'), t('tk.inprog'), t('tk.done')]}
            colors={['#94a3b8', '#5b76f4', '#00c979']}
          />
        </div>
        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
          <h3 className="font-display font-semibold mb-4">{t('ov.upcoming')}</h3>
          {upcoming.length === 0 && <Empty text={t('cmn.none')} />}
          <div className="space-y-2.5">
            {upcoming.map((k) => (
              <div key={k.id} className="flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0"><p className="truncate font-medium">{k.title}</p><p className="text-xs opacity-50">{clientName(k.client_id)}</p></div>
                <span className="text-xs font-semibold shrink-0 flex items-center gap-1">
                  {k.due_date && new Date(k.due_date) < new Date() && <AlertCircle size={13} className="text-red-500" />}
                  {k.due_date}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
          <h3 className="font-display font-semibold mb-4">{t('ov.recentTx')}</h3>
          {recentTx.length === 0 && <Empty text={t('cmn.none')} />}
          <div className="space-y-2.5">
            {recentTx.map((x) => (
              <div key={x.id} className="flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0"><p className="truncate font-medium">{clientName(x.client_id)}</p><p className="text-xs opacity-50">{x.method} · {x.tx_date}</p></div>
                <span className="font-semibold text-accent-600 dark:text-accent-400 shrink-0">৳{Number(x.amount).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {byClient.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-4 mt-6">
          <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
            <h3 className="font-display font-semibold mb-4">{t('fn.byClient')}</h3>
            <BarChart data={revByClient} labels={byClient.map((c) => (c.company || c.name).split(' ')[0])} />
          </div>
          <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
            <h3 className="font-display font-semibold mb-2">{t('ov.rankTrend')} — 6 mo</h3>
            <p className="text-xs opacity-50 mb-3">{t('fn.total')}</p>
            <LineChart data={sixMonths} labels={['M1', 'M2', 'M3', 'M4', 'M5', 'M6']} height={200} color="#00c979" />
          </div>
        </div>
      )}
    </>
  );
}
