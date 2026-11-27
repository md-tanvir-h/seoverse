import { useState } from 'react';
import { Plus, Trash2, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, Badge, Empty } from '@/components/ui';
import { useTable } from '@/lib/auth';
import { useDash } from '@/pages/Dashboard';
import { exportCsv } from '@/lib/exporters';
import type { Client, ContentItem } from '@/lib/types';

const STATUSES: Array<ContentItem['status']> = ['draft', 'review', 'published'];

export default function Calendar() {
  const { t } = useApp();
  const { clientId } = useDash();
  const { rows, insert, update, remove } = useTable<ContentItem>('content_items');
  const clients = useTable<Client>('clients');
  const [modal, setModal] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
  const [form, setForm] = useState({ client_id: '', title: '', type: 'blog', status: 'draft', assignee: '', due_date: '' });

  const cname = (id: string) => clients.rows.find((c) => c.id === id)?.company || clients.rows.find((c) => c.id === id)?.name || '—';
  const list = rows.filter((c) => clientId === 'all' || c.client_id === clientId);

  // week columns: Mon..Sun of the offset week
  const weekDays = (() => {
    const d = new Date();
    const dow = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - dow + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const x = new Date(d); x.setDate(d.getDate() + i);
      return x.toISOString().slice(0, 10);
    });
  })();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await insert({ ...form, client_id: form.client_id || clients.rows[0]?.id, status: form.status as ContentItem['status'] });
    setModal(false);
  };

  const cycle = (c: ContentItem) => {
    const next = STATUSES[(STATUSES.indexOf(c.status) + 1) % 3];
    update(c.id, { status: next });
  };

  const tone: Record<string, string> = { draft: 'gray', review: 'amber', published: 'green' };

  return (
    <>
      <PageHeader title={t('ca.title')} sub={t('ca.sub')}
        action={
          <div className="flex gap-2">
            <button onClick={() => list.length && exportCsv('content-calendar.csv', list.map(({ id, ...r }) => ({ client: cname(r.client_id), ...r })))}
              className="flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/15 text-sm font-semibold px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><Download size={15} />CSV</button>
            <button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('ca.add')}</button>
          </div>
        } />

      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold">{t('ca.week')}</h3>
        <div className="flex items-center gap-1">
          <button onClick={() => setWeekOffset(weekOffset - 1)} className="p-2 rounded-lg border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><ChevronLeft size={15} /></button>
          <button onClick={() => setWeekOffset(0)} className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">{t('cmn.all')}</button>
          <button onClick={() => setWeekOffset(weekOffset + 1)} className="p-2 rounded-lg border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><ChevronRight size={15} /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {weekDays.map((day) => {
          const items = list.filter((c) => c.due_date === day);
          const dt = new Date(day + 'T00:00:00');
          const isToday = day === new Date().toISOString().slice(0, 10);
          return (
            <div key={day} className={`rounded-xl border p-3 min-h-36 ${isToday ? 'border-primary-500 bg-primary-500/5' : 'border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card'}`}>
              <p className={`text-xs font-semibold mb-2 ${isToday ? 'text-primary-500' : 'opacity-50'}`}>
                {dt.toLocaleDateString('en', { weekday: 'short', day: 'numeric' })}
              </p>
              <div className="space-y-2">
                {items.map((c) => (
                  <div key={c.id} className="group rounded-lg bg-black/[.04] dark:bg-white/5 comfort:bg-white/50 p-2 text-xs hover:shadow transition-all">
                    <div className="flex items-start justify-between gap-1">
                      <p className="font-medium leading-snug cursor-pointer" onClick={() => cycle(c)} title="click to advance status">{c.title}</p>
                      <button onClick={() => window.confirm(t('cmn.confirmDel')) && remove(c.id)} className="opacity-0 group-hover:opacity-100 text-red-500 transition-opacity"><Trash2 size={11} /></button>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <Badge tone={tone[c.status]}>{t(`ca.${c.status}`)}</Badge>
                      <span className="opacity-40 truncate">{cname(c.client_id).split(' ')[0]}</span>
                    </div>
                    {c.assignee && <p className="text-[10px] opacity-50 mt-1">@{c.assignee}</p>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {list.length === 0 && <Empty text={t('cmn.none')} />}

      <Modal open={modal} onClose={() => setModal(false)} title={t('ca.add')}>
        <form onSubmit={save} className="space-y-3">
          <Field label={t('cmn.client')}>
            <select required className={inputCls} value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">—</option>
              {clients.rows.map((c) => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}
            </select>
          </Field>
          <Field label={t('cmn.title')}><input required className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('ca.type')}>
              <select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {['blog', 'landing', 'video', 'infographic'].map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </Field>
            <Field label={t('bl.status')}>
              <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{t(`ca.${s}`)}</option>)}
              </select>
            </Field>
            <Field label={t('ca.assignee')}><input className={inputCls} value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} /></Field>
            <Field label={t('ca.due')}><input type="date" className={inputCls} value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></Field>
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 transition-colors">{t('cmn.save')}</button>
        </form>
      </Modal>
    </>
  );
}
