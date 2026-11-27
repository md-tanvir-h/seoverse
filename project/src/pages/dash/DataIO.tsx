import { useRef, useState } from 'react';
import { Download, Upload, FileJson, FileSpreadsheet, Database as DbIcon, Loader2, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { PageHeader } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { exportCsv, exportJson } from '@/lib/exporters';
import type { Client } from '@/lib/types';

const TABLES = ['clients', 'keywords', 'backlinks', 'audits', 'content_items', 'tasks', 'time_logs', 'transactions', 'notes'] as const;

export default function DataIO() {
  const { t } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState('');

  const flash = (msg: string) => { setDone(msg); setTimeout(() => setDone(''), 3000); };

  const exportAll = async () => {
    setBusy('all');
    const out: Record<string, unknown> = { exported_at: new Date().toISOString(), app: 'SEOverse' };
    for (const tb of TABLES) {
      const res = await supabase.from(tb).select('*');
      out[tb] = res.data ?? [];
    }
    exportJson(`seoverse-backup-${new Date().toISOString().slice(0, 10)}.json`, out);
    setBusy(''); flash(t('dt.imported'));
  };

  const exportTableCsv = async (tb: string) => {
    setBusy(tb);
    const res = await supabase.from(tb).select('*');
    const rows = (res.data ?? []) as Record<string, unknown>[];
    if (rows.length) exportCsv(`${tb}.csv`, rows);
    setBusy(''); flash(t('dt.exported') || 'CSV exported');
  };

  const importJson = async (file: File) => {
    setBusy('import');
    try {
      const text = await file.text();
      const data = JSON.parse(text) as Record<string, unknown[]>;
      for (const tb of TABLES) {
        const rows = data[tb];
        if (Array.isArray(rows) && rows.length) {
          const clean = (rows as Record<string, unknown>[]).map(({ id, ...r }) => r);
          const { error } = await supabase.from(tb).insert(clean);
          if (error) throw error;
        }
      }
      flash(t('dt.imported'));
    } catch (ex) {
      flash(`Import failed: ${ex instanceof Error ? ex.message : 'invalid file'}`);
    } finally { setBusy(''); if (fileRef.current) fileRef.current.value = ''; }
  };

  return (
    <>
      <PageHeader title={t('dt.title')} sub={t('dt.sub')} />
      {done && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-accent-500/10 text-accent-600 dark:text-accent-400 px-4 py-3 text-sm font-medium">
          <CheckCircle2 size={16} />{done}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-6">
          <div className="w-11 h-11 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center mb-4"><Download size={20} /></div>
          <h3 className="font-display font-semibold text-lg">{t('dt.exp')}</h3>
          <p className="text-sm opacity-60 mt-1">{t('dt.expSub')}</p>
          <button onClick={exportAll} disabled={busy === 'all'}
            className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 transition-colors disabled:opacity-50">
            {busy === 'all' ? <Loader2 size={16} className="animate-spin" /> : <FileJson size={16} />}{t('dt.exportAll')}
          </button>
          <div className="mt-4">
            <p className="text-xs font-semibold opacity-60 uppercase tracking-wide mb-2">{t('dt.exportCsv')}</p>
            <div className="grid grid-cols-2 gap-2">
              {TABLES.map((tb) => (
                <button key={tb} onClick={() => exportTableCsv(tb)} disabled={busy === tb}
                  className="flex items-center gap-1.5 rounded-lg border border-black/10 dark:border-white/15 text-xs font-medium px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50 capitalize">
                  <FileSpreadsheet size={13} />{tb.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 comfort:bg-comfort-card p-6">
          <div className="w-11 h-11 rounded-xl bg-accent-500/10 text-accent-500 flex items-center justify-center mb-4"><Upload size={20} /></div>
          <h3 className="font-display font-semibold text-lg">{t('dt.imp')}</h3>
          <p className="text-sm opacity-60 mt-1">{t('dt.impSub')}</p>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
          <button onClick={() => fileRef.current?.click()} disabled={busy === 'import'}
            className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-black/15 dark:border-white/20 hover:border-primary-500 hover:text-primary-500 font-semibold py-8 transition-colors disabled:opacity-50">
            {busy === 'import' ? <Loader2 size={18} className="animate-spin" /> : <DbIcon size={18} />}{t('dt.importFile')}
          </button>
        </div>
      </div>
    </>
  );
}
