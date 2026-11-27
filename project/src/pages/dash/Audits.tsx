import { useState } from 'react';
import { Plus, Trash2, FileDown, ShieldCheck } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader, Modal, Field, inputCls, Donut, Empty } from '@/components/ui';
import { useTable } from '@/lib/auth';
import { useDash } from '@/pages/Dashboard';
import { exportAuditPdf } from '@/lib/exporters';
import type { Client, Audit, AuditIssue } from '@/lib/types';

const blankIssues: AuditIssue[] = [{ title: 'Missing meta descriptions', severity: 'warning', count: 5 }];

export default function Audits() {
  const { t } = useApp();
  const { clientId } = useDash();
  const { rows, insert, remove } = useTable<Audit>('audits');
  const clients = useTable<Client>('clients');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ client_id: '', title: '', health_score: 75 });
  const [issues, setIssues] = useState<AuditIssue[]>(blankIssues);

  const cname = (id: string) => clients.rows.find((c) => c.id === id)?.company || clients.rows.find((c) => c.id === id)?.name || '—';
  const list = rows.filter((a) => clientId === 'all' || a.client_id === clientId);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await insert({ ...form, client_id: form.client_id || clients.rows[0]?.id, health_score: Math.min(100, Math.max(0, form.health_score)), issues });
    setModal(false); setIssues(blankIssues);
  };

  const sevTone: Record<string, string> = { critical: 'bg-red-500', warning: 'bg-amber-500', info: 'bg-primary-500' };

  return (
    <>
      <PageHeader title={t('au.title')} sub={t('au.sub')}
        action={<button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5"><Plus size={16} />{t('au.add')}</button>} />

      {list.length === 0 && <Empty text={t('cmn.none')} />}
      <div className="grid md:grid-cols-2 gap-4">
        {list.map((a) => (
          <div key={a.id} className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-6 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs opacity-50 mb-1">{cname(a.client_id)} · {new Date(a.created_at).toLocaleDateString()}</p>
                <h3 className="font-display font-semibold">{a.title}</h3>
              </div>
              <Donut value={a.health_score} />
            </div>
            <div className="mt-4">
              <p className="text-xs font-semibold opacity-60 uppercase tracking-wide mb-2">{t('au.issues')} ({a.issues.length})</p>
              <div className="space-y-1.5">
                {(a.issues as AuditIssue[]).map((i, n) => (
                  <div key={n} className="flex items-center justify-between gap-2 text-sm rounded-lg bg-black/[.04] dark:bg-white/5 comfort:bg-white/40 px-3 py-2">
                    <span className="flex items-center gap-2 min-w-0"><span className={`w-2 h-2 rounded-full shrink-0 ${sevTone[i.severity]}`} /><span className="truncate">{i.title}</span></span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="text-xs opacity-50 capitalize">{t(`au.${i.severity}`)}</span>
                      <span className="text-xs font-bold">{i.count}</span>
                    </span>
                  </div>
                ))}
                {a.issues.length === 0 && <p className="flex items-center gap-2 text-sm text-accent-600 dark:text-accent-400 py-2"><ShieldCheck size={15} /> No issues — healthy site</p>}
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => exportAuditPdf(a, cname(a.client_id))}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold py-2.5 transition-colors">
                <FileDown size={15} />{t('au.exportPdf')}
              </button>
              <button onClick={() => window.confirm(t('cmn.confirmDel')) && remove(a.id)} className="rounded-xl p-2.5 border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t('au.add')}>
        <form onSubmit={save} className="space-y-3">
          <Field label={t('cmn.client')}>
            <select required className={inputCls} value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">—</option>
              {clients.rows.map((c) => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}
            </select>
          </Field>
          <Field label={t('cmn.title')}><input required className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label={`${t('au.score')} (0–100)`}><input type="number" min={0} max={100} className={inputCls} value={form.health_score} onChange={(e) => setForm({ ...form, health_score: +e.target.value })} /></Field>
          <div>
            <p className="text-xs font-medium opacity-70 mb-1.5">{t('au.issues')}</p>
            <div className="space-y-2">
              {issues.map((i, n) => (
                <div key={n} className="flex gap-2">
                  <input className={inputCls} placeholder="Issue" value={i.title} onChange={(e) => setIssues(issues.map((x, j) => j === n ? { ...x, title: e.target.value } : x))} />
                  <select className={inputCls + ' w-28'} value={i.severity} onChange={(e) => setIssues(issues.map((x, j) => j === n ? { ...x, severity: e.target.value as AuditIssue['severity'] } : x))}>
                    <option value="critical">{t('au.critical')}</option><option value="warning">{t('au.warning')}</option><option value="info">{t('au.info')}</option>
                  </select>
                  <input type="number" min={0} className={inputCls + ' w-20'} value={i.count} onChange={(e) => setIssues(issues.map((x, j) => j === n ? { ...x, count: +e.target.value } : x))} />
                  <button type="button" onClick={() => setIssues(issues.filter((_, j) => j !== n))} className="px-2 text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setIssues([...issues, { title: '', severity: 'info', count: 1 }])} className="mt-2 text-xs font-semibold text-primary-500 hover:underline flex items-center gap-1"><Plus size={12} />{t('au.issues')}</button>
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 transition-colors">{t('cmn.save')}</button>
        </form>
      </Modal>
    </>
  );
}
