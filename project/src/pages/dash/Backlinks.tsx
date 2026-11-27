import { useState } from 'react';
import { Plus, Trash2, Download, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, Badge, Empty } from '@/components/ui';
import { useTable } from '@/lib/auth';
import { useDash } from '@/pages/Dashboard';
import { exportCsv } from '@/lib/exporters';
import type { Client, Backlink } from '@/lib/types';

export default function Backlinks() {
  const { t } = useApp();
  const { globalSearch, clientId } = useDash();
  const { rows, insert, update, remove } = useTable<Backlink>('backlinks');
  const clients = useTable<Client>('clients');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ client_id: '', source_url: '', target_url: '', da: 40, dr: 35, status: 'new', spam: false, anchor: '' });

  const cname = (id: string) => clients.rows.find((c) => c.id === id)?.company || clients.rows.find((c) => c.id === id)?.name || '—';
  const q = globalSearch.toLowerCase();
  const list = rows
    .filter((b) => (clientId === 'all' || b.client_id === clientId) && (!q || b.source_url.toLowerCase().includes(q)))
    .sort((a, b) => b.da - a.da);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await insert({ ...form, client_id: form.client_id || clients.rows[0]?.id, status: form.status as Backlink['status'] });
    setModal(false);
  };

  const toggleSpam = async (b: Backlink) => update(b.id, { spam: !b.spam });

  const tone: Record<string, string> = { live: 'green', new: 'blue', lost: 'red' };

  return (
    <>
      <PageHeader title={t('bl.title')} sub={t('bl.sub')}
        action={
          <div className="flex gap-2">
            <button onClick={() => list.length && exportCsv('backlinks.csv', list.map(({ id, ...r }) => ({ client: cname(r.client_id), ...r })))}
              className="flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/15 text-sm font-semibold px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><Download size={15} />CSV</button>
            <button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('bl.add')}</button>
          </div>
        } />

      <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide opacity-50 border-b border-black/5 dark:border-white/10">
                <th className="px-5 py-3 font-medium">{t('bl.source')}</th>
                <th className="px-5 py-3 font-medium">{t('cmn.client')}</th>
                <th className="px-5 py-3 font-medium">{t('bl.da')}</th>
                <th className="px-5 py-3 font-medium">{t('bl.dr')}</th>
                <th className="px-5 py-3 font-medium">{t('bl.status')}</th>
                <th className="px-5 py-3 font-medium">{t('bl.spam')}</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id} className="border-b border-black/5 dark:border-white/5 last:border-0 hover:bg-black/[.03] dark:hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3 max-w-60">
                    <a href={b.source_url} target="_blank" rel="noreferrer" className="text-primary-500 hover:underline block truncate">{b.source_url.replace(/^https?:\/\//, '')}</a>
                    {b.anchor && <span className="text-xs opacity-40">anchor: {b.anchor}</span>}
                  </td>
                  <td className="px-5 py-3 opacity-60">{cname(b.client_id)}</td>
                  <td className="px-5 py-3">
                    <span className={`font-semibold ${b.da >= 60 ? 'text-accent-600 dark:text-accent-400' : b.da >= 30 ? 'text-amber-500' : 'text-red-500'}`}>{b.da}</span>
                  </td>
                  <td className="px-5 py-3 opacity-70">{b.dr}</td>
                  <td className="px-5 py-3"><Badge tone={tone[b.status]}>{t(`bl.${b.status}`)}</Badge></td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleSpam(b)} title="toggle spam flag" className={`p-1.5 rounded-lg transition-colors ${b.spam ? 'text-red-500 bg-red-500/10' : 'opacity-30 hover:opacity-70'}`}>
                      {b.spam ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <button onClick={() => window.confirm(t('cmn.confirmDel')) && remove(b.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <Empty text={t('cmn.none')} />}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t('bl.add')}>
        <form onSubmit={save} className="space-y-3">
          <Field label={t('cmn.client')}>
            <select required className={inputCls} value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">—</option>
              {clients.rows.map((c) => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}
            </select>
          </Field>
          <Field label={t('bl.source')}><input required type="url" className={inputCls} placeholder="https://" value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} /></Field>
          <Field label={t('bl.target')}><input className={inputCls} placeholder="https://" value={form.target_url} onChange={(e) => setForm({ ...form, target_url: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('bl.da')}><input type="number" min={0} max={100} className={inputCls} value={form.da} onChange={(e) => setForm({ ...form, da: +e.target.value })} /></Field>
            <Field label={t('bl.dr')}><input type="number" min={0} max={100} className={inputCls} value={form.dr} onChange={(e) => setForm({ ...form, dr: +e.target.value })} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('bl.status')}>
              <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="new">{t('bl.new')}</option><option value="live">{t('bl.live')}</option><option value="lost">{t('bl.lost')}</option>
              </select>
            </Field>
            <Field label={t('bl.anchor')}><input className={inputCls} value={form.anchor} onChange={(e) => setForm({ ...form, anchor: e.target.value })} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.spam} onChange={(e) => setForm({ ...form, spam: e.target.checked })} className="rounded" />{t('bl.spam')}
          </label>
          <button type="submit" className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 transition-colors">{t('cmn.save')}</button>
        </form>
      </Modal>
    </>
  );
}
