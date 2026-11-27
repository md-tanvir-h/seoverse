import { useState } from 'react';
import { Plus, Pencil, Trash2, ExternalLink, Globe, Mail, Phone, DollarSign, ListTodo, Save } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, Badge, Empty, Donut } from '@/components/ui';
import { useTable } from '@/lib/auth';
import { useDash } from '@/pages/Dashboard';
import { supabase } from '@/lib/supabase';
import type { Client, Keyword, Task, Transaction, Backlink } from '@/lib/types';

const blank = { name: '', company: '', website: '', email: '', phone: '', status: 'active', requirements: '', fee: 0, avatar_color: '#5b76f4' };

export default function Clients() {
  const { t } = useApp();
  const { globalSearch } = useDash();
  const { rows, insert, update, remove } = useTable<Client>('clients');
  const keywords = useTable<Keyword>('keywords');
  const tasks = useTable<Task>('tasks');
  const tx = useTable<Transaction>('transactions');
  const backlinks = useTable<Backlink>('backlinks');

  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState<Client | null>(null);
  const [form, setForm] = useState<typeof blank>(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [reqDraft, setReqDraft] = useState('');

  const openAdd = () => { setForm(blank); setEditId(null); setModal(true); };
  const openEdit = (c: Client) => {
    setForm({ name: c.name, company: c.company ?? '', website: c.website ?? '', email: c.email ?? '', phone: c.phone ?? '', status: c.status, requirements: c.requirements ?? '', fee: Number(c.fee), avatar_color: c.avatar_color });
    setEditId(c.id); setModal(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) await update(editId, form); else await insert(form);
    setModal(false);
  };

  const del = async (c: Client) => {
    if (!window.confirm(t('cmn.confirmDel'))) return;
    await remove(c.id);
    if (detail?.id === c.id) setDetail(null);
  };

  const saveReqs = async () => {
    if (!detail) return;
    await update(detail.id, { requirements: reqDraft });
    setDetail({ ...detail, requirements: reqDraft });
  };

  const q = globalSearch.toLowerCase();
  const list = rows.filter((c) => !q || (c.name + (c.company ?? '')).toLowerCase().includes(q));

  const statsFor = (id: string) => {
    const kw = keywords.rows.filter((k) => k.client_id === id);
    const avg = kw.length ? kw.reduce((s, k) => s + k.position, 0) / kw.length : 0;
    return {
      kw: kw.length,
      avg,
      earned: tx.rows.filter((x) => x.client_id === id).reduce((s, x) => s + Number(x.amount), 0),
      tasks: tasks.rows.filter((k) => k.client_id === id).length,
      done: tasks.rows.filter((k) => k.client_id === id && k.status === 'done').length,
      links: backlinks.rows.filter((b) => b.client_id === id).length,
    };
  };

  const statusTone: Record<string, string> = { active: 'green', paused: 'amber', inactive: 'gray' };

  return (
    <>
      <PageHeader title={t('cl.title')} sub={t('cl.sub')}
        action={<button onClick={openAdd} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('cl.add')}</button>} />

      {list.length === 0 && !keywords.loading && <Empty text={t('cmn.none')} />}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {list.map((c) => {
          const s = statsFor(c.id);
          return (
            <div key={c.id} className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-xl text-white font-bold flex items-center justify-center shrink-0" style={{ background: c.avatar_color }}>{(c.company || c.name)[0]}</span>
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{c.company || c.name}</p>
                    <p className="text-xs opacity-50 truncate">{c.name}</p>
                  </div>
                </div>
                <Badge tone={statusTone[c.status]}>{t(`cl.${c.status}`)}</Badge>
              </div>
              {c.website && <p className="flex items-center gap-1.5 text-xs opacity-50 mt-3 truncate"><Globe size={12} />{c.website}</p>}
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="rounded-lg bg-black/5 dark:bg-white/5 comfort:bg-white/40 py-2">
                  <p className="text-sm font-bold">{s.kw}</p><p className="text-[10px] opacity-50">{t('nav.keywords')}</p>
                </div>
                <div className="rounded-lg bg-black/5 dark:bg-white/5 comfort:bg-white/40 py-2">
                  <p className="text-sm font-bold">{s.done}/{s.tasks}</p><p className="text-[10px] opacity-50">{t('cl.tasks')}</p>
                </div>
                <div className="rounded-lg bg-black/5 dark:bg-white/5 comfort:bg-white/40 py-2">
                  <p className="text-sm font-bold text-accent-600 dark:text-accent-400">৳{(s.earned / 1000).toFixed(0)}k</p><p className="text-[10px] opacity-50">{t('cl.earnings')}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => { setDetail(c); setReqDraft(c.requirements ?? ''); }} className="flex-1 rounded-lg border border-black/10 dark:border-white/15 text-xs font-semibold py-2 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">{t('cl.details')}</button>
                <button onClick={() => openEdit(c)} className="rounded-lg p-2 border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><Pencil size={14} /></button>
                <button onClick={() => del(c)} className="rounded-lg p-2 border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / edit modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editId ? t('cl.edit') : t('cl.add')}>
        <form onSubmit={save} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('cl.name')}><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label={t('cl.company')}><input className={inputCls} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></Field>
            <Field label={t('cl.website')}><input className={inputCls} placeholder="https://" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></Field>
            <Field label={t('cl.email')}><input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label={t('cl.phone')}><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label={`${t('cl.fee')} (৳)`}><input type="number" className={inputCls} value={form.fee} onChange={(e) => setForm({ ...form, fee: +e.target.value })} /></Field>
          </div>
          <Field label={t('cl.status')}>
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">{t('cl.active')}</option><option value="paused">{t('cl.paused')}</option><option value="inactive">{t('cl.inactive')}</option>
            </select>
          </Field>
          <Field label={t('cl.reqs')}><textarea rows={3} className={inputCls} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} /></Field>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="flex-1 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 flex items-center justify-center gap-2 transition-colors"><Save size={15} />{t('cmn.save')}</button>
            <button type="button" onClick={() => setModal(false)} className="rounded-xl border border-black/15 dark:border-white/20 px-5 font-semibold py-2.5">{t('cmn.cancel')}</button>
          </div>
        </form>
      </Modal>

      {/* Detail drawer */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? (detail.company || detail.name) : ''}>
        {detail && (() => {
          const s = statsFor(detail.id);
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4 text-sm">
                {detail.website && <a href={detail.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-500 hover:underline"><ExternalLink size={14} />{detail.website}</a>}
                {detail.email && <span className="flex items-center gap-1.5 opacity-60"><Mail size={14} />{detail.email}</span>}
                {detail.phone && <span className="flex items-center gap-1.5 opacity-60"><Phone size={14} />{detail.phone}</span>}
                <span className="flex items-center gap-1.5 opacity-60"><DollarSign size={14} />৳{Number(detail.fee).toLocaleString()}{t('mo')}</span>
              </div>
              <div className="flex items-center gap-5 rounded-xl bg-black/5 dark:bg-white/5 comfort:bg-white/40 p-4">
                <Donut value={s.tasks ? Math.round((s.done / s.tasks) * 100) : 0} label="done" />
                <div className="text-sm space-y-1">
                  <p className="flex justify-between gap-6"><span className="opacity-60">{t('cl.tasks')}</span><b>{s.done}/{s.tasks}</b></p>
                  <p className="flex justify-between gap-6"><span className="opacity-60">{t('kw.pos')} (avg)</span><b>#{s.avg ? s.avg.toFixed(1) : '—'}</b></p>
                  <p className="flex justify-between gap-6"><span className="opacity-60">{t('nav.backlinks')}</span><b>{s.links}</b></p>
                  <p className="flex justify-between gap-6"><span className="opacity-60">{t('cl.earnings')}</span><b className="text-accent-600 dark:text-accent-400">৳{s.earned.toLocaleString()}</b></p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold opacity-60 mb-1.5">{t('cl.reqsLabel')}</p>
                <textarea rows={4} className={inputCls} value={reqDraft} onChange={(e) => setReqDraft(e.target.value)} placeholder={t('cl.reqs')} />
                <button onClick={saveReqs} className="mt-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold px-4 py-2 flex items-center gap-1.5 transition-colors"><ListTodo size={13} />{t('cmn.save')}</button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </>
  );
}
