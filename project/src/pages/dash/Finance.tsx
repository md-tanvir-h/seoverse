import { useMemo, useState } from 'react';
import { Plus, Trash2, Download, Wallet, TrendingUp, Users, Landmark } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, StatCard, Empty } from '@/components/ui';
import { useTable } from '@/lib/auth';
import { useDash } from '@/pages/Dashboard';
import { exportCsv } from '@/lib/exporters';
import type { Client, Transaction } from '@/lib/types';

export default function Finance() {
  const { t } = useApp();
  const { clientId } = useDash();
  const { rows, insert, remove } = useTable<Transaction>('transactions');
  const clients = useTable<Client>('clients');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ client_id: '', amount: 0, tx_date: new Date().toISOString().slice(0, 10), method: 'bKash', note: '' });

  const cname = (id: string) => clients.rows.find((c) => c.id === id)?.company || clients.rows.find((c) => c.id === id)?.name || '—';
  const list = rows.filter((x) => clientId === 'all' || x.client_id === clientId);

  const total = list.reduce((s, x) => s + Number(x.amount), 0);
  const thisMonth = list.filter((x) => new Date(x.tx_date).getMonth() === new Date().getMonth() && new Date(x.tx_date).getFullYear() === new Date().getFullYear()).reduce((s, x) => s + Number(x.amount), 0);

  const byClient = useMemo(() => {
    const m = new Map<string, number>();
    list.forEach((x) => m.set(x.client_id, (m.get(x.client_id) ?? 0) + Number(x.amount)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [list]);

  const monthly = useMemo(() => {
    const m = new Map<string, number>();
    list.forEach((x) => {
      const key = x.tx_date.slice(0, 7);
      m.set(key, (m.get(key) ?? 0) + Number(x.amount));
    });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
  }, [list]);

  const maxMonthly = Math.max(...monthly.map(([, v]) => v), 1);
  const maxClient = Math.max(...byClient.map(([, v]) => v), 1);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await insert({ ...form, client_id: form.client_id || clients.rows[0]?.id });
    setModal(false);
  };

  const avg = clients.rows.length ? Math.round(total / clients.rows.length) : 0;

  return (
    <>
      <PageHeader title={t('fn.title')} sub={t('fn.sub')}
        action={<button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('fn.add')}</button>} />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={<Wallet size={20} />} label={t('fn.total')} value={`৳${total.toLocaleString()}`} color="#00c979" />
        <StatCard icon={<TrendingUp size={20} />} label={t('fn.month')} value={`৳${thisMonth.toLocaleString()}`} color="#5b76f4" />
        <StatCard icon={<Users size={20} />} label={t('fn.avg')} value={`৳${avg.toLocaleString()}`} color="#f59e0b" />
        <StatCard icon={<Landmark size={20} />} label={t('fn.tx')} value={list.length} color="#8b5cf6" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
          <h3 className="font-display font-semibold mb-4">{t('fn.byClient')}</h3>
          {byClient.length === 0 && <Empty text={t('cmn.none')} />}
          <div className="space-y-3">
            {byClient.map(([id, v]) => (
              <div key={id}>
                <div className="flex justify-between text-sm mb-1"><span className="opacity-70">{cname(id)}</span><b>৳{v.toLocaleString()}</b></div>
                <div className="h-2.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-700" style={{ width: `${(v / maxClient) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5">
          <h3 className="font-display font-semibold mb-4">Monthly income</h3>
          {monthly.length === 0 && <Empty text={t('cmn.none')} />}
          <div className="flex items-end gap-3 h-44">
            {monthly.map(([m, v]) => (
              <div key={m} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full flex items-end justify-center h-full">
                  <div className="w-full max-w-10 rounded-t-lg relative bg-gradient-to-t from-primary-600 to-primary-400 group-hover:opacity-80 transition-all" style={{ height: `${(v / maxMonthly) * 100}%`, minHeight: 4 }}>
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">৳{v.toLocaleString()}</span>
                  </div>
                </div>
                <span className="text-[11px] opacity-60">{m}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card overflow-hidden mt-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/5 dark:border-white/10">
          <h3 className="font-display font-semibold">{t('fn.tx')}</h3>
          <button onClick={() => list.length && exportCsv('transactions.csv', list.map(({ id, ...r }) => ({ client: cname(r.client_id), ...r })))}
            className="flex items-center gap-2 rounded-lg border border-black/10 dark:border-white/15 text-xs font-semibold px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><Download size={13} />CSV</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide opacity-50 border-b border-black/5 dark:border-white/10">
                <th className="px-5 py-3 font-medium">{t('cmn.client')}</th>
                <th className="px-5 py-3 font-medium">{t('fn.amount')}</th>
                <th className="px-5 py-3 font-medium">{t('fn.method')}</th>
                <th className="px-5 py-3 font-medium">{t('fn.date')}</th>
                <th className="px-5 py-3 font-medium">{t('fn.note')}</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id} className="border-b border-black/5 dark:border-white/5 last:border-0 hover:bg-black/[.03] dark:hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3 font-medium">{cname(x.client_id)}</td>
                  <td className="px-5 py-3 font-bold text-accent-600 dark:text-accent-400">৳{Number(x.amount).toLocaleString()}</td>
                  <td className="px-5 py-3 opacity-60">{x.method}</td>
                  <td className="px-5 py-3 opacity-60">{x.tx_date}</td>
                  <td className="px-5 py-3 opacity-50 max-w-48 truncate">{x.note}</td>
                  <td className="px-3 py-3">
                    <button onClick={() => window.confirm(t('cmn.confirmDel')) && remove(x.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <Empty text={t('cmn.none')} />}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t('fn.add')}>
        <form onSubmit={save} className="space-y-3">
          <Field label={t('cmn.client')}>
            <select required className={inputCls} value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">—</option>
              {clients.rows.map((c) => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t('fn.amount')} (৳)`}><input required type="number" min={0} className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: +e.target.value })} /></Field>
            <Field label={t('fn.date')}><input type="date" className={inputCls} value={form.tx_date} onChange={(e) => setForm({ ...form, tx_date: e.target.value })} /></Field>
          </div>
          <Field label={t('fn.method')}>
            <select className={inputCls} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              {['bKash', 'Nagad', 'Bank transfer', 'Card', 'Cash'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          <Field label={t('fn.note')}><input className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
          <button type="submit" className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 transition-colors">{t('cmn.save')}</button>
        </form>
      </Modal>
    </>
  );
}
