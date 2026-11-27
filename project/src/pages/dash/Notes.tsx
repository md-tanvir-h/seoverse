import { useState } from 'react';
import { Plus, Trash2, Pin, PinOff } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, Empty } from '@/components/ui';
import { useTable } from '@/lib/auth';
import type { Note } from '@/lib/types';

export default function Notes() {
  const { t } = useApp();
  const { rows, insert, update, remove } = useTable<Note>('notes');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', body: '' });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await insert(form);
    setForm({ title: '', body: '' }); setModal(false);
  };

  const sorted = [...rows].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <>
      <PageHeader title={t('nt.title')} sub={t('nt.sub')}
        action={<button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('nt.add')}</button>} />

      {rows.length === 0 && <Empty text={t('cmn.none')} />}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
        {sorted.map((n) => (
          <div key={n.id} className="break-inside-avoid mb-4 rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-5 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold">{n.title}</h3>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => update(n.id, { pinned: !n.pinned })} title={t('nt.pin')}
                  className={`p-1.5 rounded-lg transition-colors ${n.pinned ? 'text-amber-500 bg-amber-500/10' : 'opacity-40 hover:opacity-100'}`}>
                  {n.pinned ? <Pin size={13} /> : <PinOff size={13} />}
                </button>
                <button onClick={() => window.confirm(t('cmn.confirmDel')) && remove(n.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={13} /></button>
              </div>
            </div>
            {n.body && <p className="text-sm opacity-60 mt-2 whitespace-pre-wrap leading-relaxed">{n.body}</p>}
            <p className="text-[11px] opacity-40 mt-3">{new Date(n.created_at).toLocaleDateString()}</p>
          </div>
        ))}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t('nt.add')}>
        <form onSubmit={save} className="space-y-3">
          <Field label={t('cmn.title')}><input required className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label={t('fn.note')}><textarea rows={5} className={inputCls} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
          <button type="submit" className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 transition-colors">{t('cmn.save')}</button>
        </form>
      </Modal>
    </>
  );
}
