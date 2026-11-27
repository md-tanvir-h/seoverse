import { useState } from 'react';
import { Plus, Trash2, Clock, Send, AlertTriangle } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, Badge, Empty } from '@/components/ui';
import { useTable } from '@/lib/auth';
import { useDash } from '@/pages/Dashboard';
import { supabase } from '@/lib/supabase';
import { exportCsv } from '@/lib/exporters';
import type { Client, Task, TimeLog } from '@/lib/types';

export default function Tasks() {
  const { t } = useApp();
  const { clientId, globalSearch } = useDash();
  const { rows, insert, update, remove, refresh } = useTable<Task>('tasks');
  const clients = useTable<Client>('clients');
  const [modal, setModal] = useState(false);
  const [logTask, setLogTask] = useState<Task | null>(null);
  const [logHours, setLogHours] = useState(2);
  const [logNote, setLogNote] = useState('');
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [form, setForm] = useState({ client_id: '', title: '', requirement: '', status: 'pending', priority: 'medium', assignee: '', due_date: '' });

  const cname = (id: string) => clients.rows.find((c) => c.id === id)?.company || clients.rows.find((c) => c.id === id)?.name || '—';
  const q = globalSearch.toLowerCase();
  const list = rows
    .filter((k) => (clientId === 'all' || k.client_id === clientId) && (!q || k.title.toLowerCase().includes(q)))
    .sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await insert({ ...form, client_id: form.client_id || clients.rows[0]?.id, status: form.status as Task['status'], priority: form.priority as Task['priority'] });
    await supabase.from('notifications').insert({ title: t('tk.add'), body: `${form.title} — ${cname(form.client_id || clients.rows[0]?.id)}`, type: 'task' });
    setModal(false);
  };

  const openLogs = async (task: Task) => {
    setLogTask(task); setLogHours(2); setLogNote('');
    const res = await supabase.from('time_logs').select('*').eq('task_id', task.id).order('log_date', { ascending: false });
    if (!res.error) setLogs((res.data ?? []) as TimeLog[]);
  };

  const addLog = async () => {
    if (!logTask) return;
    await supabase.from('time_logs').insert({ task_id: logTask.id, hours: logHours, note: logNote || null, log_date: new Date().toISOString().slice(0, 10) });
    await openLogs(logTask);
    await refresh();
  };

  const delLog = async (id: string) => { await supabase.from('time_logs').delete().eq('id', id); if (logTask) await openLogs(logTask); await refresh(); };

  const hoursOf = (task: Task) => (task.time_logs ?? []).reduce((s, l) => s + Number(l.hours), 0);
  const overdue = (k: Task) => k.status !== 'done' && k.due_date && new Date(k.due_date) < new Date();

  const tone: Record<string, string> = { pending: 'gray', 'in-progress': 'blue', done: 'green' };
  const prio: Record<string, string> = { high: 'red', medium: 'amber', low: 'gray' };

  return (
    <>
      <PageHeader title={t('tk.title')} sub={t('tk.sub')}
        action={
          <div className="flex gap-2">
            <button onClick={() => list.length && exportCsv('tasks.csv', list.map(({ id, time_logs, ...r }) => ({ client: cname(r.client_id), hours: (time_logs ?? []).reduce((s, l) => s + Number(l.hours), 0), ...r })))}
              className="flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/15 text-sm font-semibold px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">CSV</button>
            <button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('tk.add')}</button>
          </div>
        } />

      {list.length === 0 && <Empty text={t('cmn.none')} />}
      <div className="space-y-3">
        {list.map((k) => (
          <div key={k.id} className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-4 sm:p-5 hover:shadow-md transition-all">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`font-semibold ${k.status === 'done' ? 'line-through opacity-50' : ''}`}>{k.title}</h3>
                  <Badge tone={tone[k.status]}>{t(`tk.${k.status === 'in-progress' ? 'inprog' : k.status}`)}</Badge>
                  <Badge tone={prio[k.priority]}>{t(`tk.${k.priority === 'medium' ? 'med' : k.priority}`)}</Badge>
                  {overdue(k) && <Badge tone="red"><AlertTriangle size={11} />overdue</Badge>}
                </div>
                {k.requirement && <p className="text-sm opacity-60 mt-1.5 leading-relaxed">{k.requirement}</p>}
                <p className="text-xs opacity-50 mt-1.5">{cname(k.client_id)}{k.assignee ? ` · @${k.assignee}` : ''}{k.due_date ? ` · ${t('tk.due')} ${k.due_date}` : ''} · {t('tk.logged')} {hoursOf(k)}h</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <select value={k.status} onChange={(e) => update(k.id, { status: e.target.value as Task['status'] })}
                  className="rounded-lg border border-black/10 dark:border-white/15 comfort:border-black/15 bg-transparent text-xs px-2 py-1.5 outline-none">
                  <option value="pending">{t('tk.pending')}</option><option value="in-progress">{t('tk.inprog')}</option><option value="done">{t('tk.done')}</option>
                </select>
                <button onClick={() => openLogs(k)} title={t('tk.logTime')} className="p-2 rounded-lg border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><Clock size={14} /></button>
                <button onClick={() => window.confirm(t('cmn.confirmDel')) && remove(k.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t('tk.add')}>
        <form onSubmit={save} className="space-y-3">
          <Field label={t('cmn.client')}>
            <select required className={inputCls} value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">—</option>
              {clients.rows.map((c) => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}
            </select>
          </Field>
          <Field label={t('cmn.title')}><input required className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label={t('cl.reqs')}><textarea rows={3} className={inputCls} value={form.requirement} onChange={(e) => setForm({ ...form, requirement: e.target.value })} placeholder="Detailed requirement / instructions…" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('tk.priority')}>
              <select className={inputCls} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">{t('tk.low')}</option><option value="medium">{t('tk.med')}</option><option value="high">{t('tk.high')}</option>
              </select>
            </Field>
            <Field label={t('ca.assignee')}><input className={inputCls} value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} /></Field>
            <Field label={t('ca.due')}><input type="date" className={inputCls} value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></Field>
            <Field label={t('bl.status')}>
              <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="pending">{t('tk.pending')}</option><option value="in-progress">{t('tk.inprog')}</option><option value="done">{t('tk.done')}</option>
              </select>
            </Field>
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 flex items-center justify-center gap-2 transition-colors"><Send size={15} />{t('cmn.save')}</button>
        </form>
      </Modal>

      {/* time log modal */}
      <Modal open={!!logTask} onClose={() => setLogTask(null)} title={`${t('tk.logTime')} — ${logTask?.title ?? ''}`}>
        <div className="space-y-4">
          <div className="flex gap-2 items-end">
            <Field label={`${t('tk.hours')}`}><input type="number" min={0.5} step={0.5} className={inputCls + ' w-24'} value={logHours} onChange={(e) => setLogHours(+e.target.value)} /></Field>
            <div className="flex-1"><Field label={t('fn.note')}><input className={inputCls} value={logNote} onChange={(e) => setLogNote(e.target.value)} /></Field></div>
            <button onClick={addLog} className="rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 transition-colors">{t('cmn.save')}</button>
          </div>
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {logs.map((l) => (
              <div key={l.id} className="flex items-center justify-between text-sm rounded-lg bg-black/[.04] dark:bg-white/5 comfort:bg-white/40 px-3 py-2">
                <span className="flex items-center gap-2"><Clock size={13} className="opacity-40" />{l.log_date} · <b>{l.hours}h</b>{l.note && <span className="opacity-50">— {l.note}</span>}</span>
                <button onClick={() => delLog(l.id)} className="text-red-500 p-1 rounded hover:bg-red-500/10"><Trash2 size={13} /></button>
              </div>
            ))}
            {logs.length === 0 && <Empty text={t('cmn.none')} />}
          </div>
          <p className="text-sm font-semibold">{t('tk.logged')}: {logs.reduce((s, l) => s + Number(l.hours), 0)}h</p>
        </div>
      </Modal>
    </>
  );
}
