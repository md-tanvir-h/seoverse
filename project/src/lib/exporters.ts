import type { Audit, AuditIssue } from './types';

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename);
}

export function exportJson(filename: string, data: unknown) {
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename);
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function exportAuditPdf(audit: Audit, clientName: string) {
  const sevColor: Record<string, string> = { critical: '#ef4444', warning: '#f59e0b', info: '#3b82f6' };
  const issueRows = (audit.issues as AuditIssue[])
    .map(
      (i, n) => `<tr>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb">${n + 1}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb"><span style="display:inline-block;width:10px;height:10px;border-radius:99px;background:${sevColor[i.severity] ?? '#3b82f6'};margin-right:6px"></span>${esc(i.title)}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-transform:capitalize">${esc(i.severity)}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${i.count}</td>
      </tr>`,
    )
    .join('');
  const score = audit.health_score;
  const scoreColor = score >= 80 ? '#00a262' : score >= 50 ? '#f59e0b' : '#ef4444';
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(audit.title)} — SEOverse Audit</title>
  <style>body{font-family:Inter,Segoe UI,Arial,sans-serif;margin:0;background:#f8fafc;color:#0f172a}
  .page{max-width:800px;margin:24px auto;background:#fff;border-radius:16px;padding:48px;box-shadow:0 1px 4px rgba(0,0,0,.08)}
  h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:32px 0 12px}
  .muted{color:#64748b;font-size:13px}
  .brand{display:flex;align-items:center;gap:8px;margin-bottom:32px}
  .logo{width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,#5b76f4,#00c979);display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:700}
  .score{display:flex;align-items:center;gap:20px;background:#f1f5f9;border-radius:12px;padding:20px;margin:16px 0}
  .ring{width:88px;height:88px;border-radius:99px;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#fff;background:conic-gradient(${scoreColor} ${score}%,#e2e8f0 0)}
  .ring>span{width:68px;height:68px;border-radius:99px;background:#fff;display:flex;align-items:center;justify-content:center}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th{text-align:left;padding:8px;background:#f1f5f9;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#475569}
  td:last-child,th:last-child{text-align:right}
  .foot{margin-top:32px;font-size:11px;color:#94a3b8;text-align:center}
  @media print{.page{box-shadow:none;margin:0;max-width:none}}</style></head>
  <body><div class="page">
    <div class="brand"><span class="logo">S</span><strong>SEOverse</strong><span class="muted">Site Audit Report</span></div>
    <h1>${esc(audit.title)}</h1>
    <p class="muted">Client: ${esc(clientName)} &nbsp;•&nbsp; Generated ${new Date().toLocaleDateString()} &nbsp;•&nbsp; by SEOverse</p>
    <div class="score">
      <div class="ring"><span style="color:${scoreColor}">${score}</span></div>
      <div><div style="font-weight:600">Site Health Score</div>
      <div class="muted">${score >= 80 ? 'Great shape — keep it up.' : score >= 50 ? 'Some issues need attention.' : 'Critical issues found — act now.'}</div></div>
    </div>
    <h2>Technical Issues</h2>
    <table><thead><tr><th>#</th><th>Issue</th><th>Severity</th><th>Pages</th></tr></thead><tbody>${issueRows || '<tr><td colspan=4 class=muted>No issues recorded</td></tr>'}</tbody></table>
    <div class="foot">Prepared with SEOverse — the all-in-one SEO agency dashboard • seoverse.app</div>
  </div></body></html>`;
  const w = window.open('', '_blank');
  if (w) {
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 400);
  }
}
