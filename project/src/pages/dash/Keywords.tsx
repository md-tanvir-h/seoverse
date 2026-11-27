import { useState } from 'react';
import { Plus, Trash2, TrendingUp, TrendingDown, Minus, Download } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, Badge, Empty } from '@/components/ui';
import { useTable } from '@/lib/auth';
import { useDash } from '@/pages/Dashboard';
import { exportCsv } from '@/lib/exporters';
import type { Client, Keyword } from '@/lib/types';

export default function Keywords() {
  const { t } = useApp();
  const { globalSearch, clientId } = useDash();
  const { rows, insert, remove } = useTable<Keyword>('keywords');
  const clients = useTable<Client>('clients');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ client_id: '', keyword: '', position: 10, prev_position: 15, volume: 1000, url: '' });

  const cname = (id: string) => clients.rows.find((c) => c.id === id)?.company || clients.rows.find((c) => c.id === id)?.name || '—';
  const q = globalSearch.toLowerCase();
  const list = rows
    .filter((k) => (clientId === 'all' || k.client_id === clientId) && (!q || k.keyword.toLowerCase().includes(q)))
    .sort((a, b) => a.position - b.position);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await insert({ ...form, client_id: form.client_id || clients.rows[0]?.id });
    setModal(false);
  };

  return (
    <>
      <PageHeader title={t('kw.title')} sub={t('kw.sub')}
        action={
          <div className="flex gap-2">
            <button onClick={() => list.length && exportCsv('keywords.csv', list.map(({ id, ...r }) => ({ client: cname(r.client_id), ...r })))}
              className="flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/15 text-sm font-semibold px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><Download size={15} />CSV</button>
            <button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('kw.add')}</button>
          </div>
        } />

      <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide opacity-50 border-b border-black/5 dark:border-white/10">
                <th className="px-5 py-3 font-medium">{t('kw.keyword')}</th>
                <th className="px-5 py-3 font-medium">{t('cmn.client')}</th>
                <th className="px-5 py-3 font-medium">{t('kw.pos')}</th>
                <th className="px-5 py-3 font-medium">{t('kw.prev')}</th>
                <th className="px-5 py-3 font-medium">{t('kw.trend')}</th>
                <th className="px-5 py-3 font-medium text-right">{t('kw.vol')}</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {list.map((k) => {
                const up = k.position < k.prev_position;
                const flat = k.position === k.prev_position;
                return (
                  <tr key={k.id} className="border-b border-black/5 dark:border-white/5 last:border-0 hover:bg-black/[.03] dark:hover:bg-white/5 transition-colors">
                    <td className="px-5 py-3 font-medium">{k.keyword}</td>
                    <td className="px-5 py-3 opacity-60">{cname(k.client_id)}</td>
                    <td className="px-5 py-3"><span className={`font-bold ${k.position <= 3 ? 'text-accent-600 dark:text-accent-400' : ''}`}>#{k.position}</span></td>
                    <td className="px-5 py-3 opacity-50">#{k.prev_position}</td>
                    <td className="px-5 py-3">
                      <Badge tone={flat ? 'gray' : up ? 'green' : 'red'}>
                        {flat ? <Minus size={11} /> : up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {flat ? '—' : `${up ? '+' : '-'}${Math.abs(k.prev_position - k.position)}`}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right opacity-70">{k.volume.toLocaleString()}</td>
                    <td className="px-3 py-3">
                      <button onClick={() => window.confirm(t('cmn.confirmDel')) && remove(k.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <Empty text={t('cmn.none')} />}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t('kw.add')}>
        <form onSubmit={save} className="space-y-3">
          <Field label={t('cmn.client')}>
            <select required className={inputCls} value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">—</option>
              {clients.rows.map((c) => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}
            </select>
          </Field>
          <Field label={t('kw.keyword')}><input required className={inputCls} value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} /></Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('kw.pos')}><input type="number" min={1} className={inputCls} value={form.position} onChange={(e) => setForm({ ...form, position: +e.target.value })} /></Field>
            <Field label={t('kw.prev')}><input type="number" min={1} className={inputCls} value={form.prev_position} onChange={(e) => setForm({ ...form, prev_position: +e.target.value })} /></Field>
            <Field label={t('kw.vol')}><input type="number" className={inputCls} value={form.volume} onChange={(e) => setForm({ ...form, volume: +e.target.value })} /></Field>
          </div>
          <Field label="URL"><input className={inputCls} placeholder="https://" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} /></Field>
          <button type="submit" className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 transition-colors">{t('cmn.save')}</button>
        </form>
      </Modal>
    </>
  );
}
