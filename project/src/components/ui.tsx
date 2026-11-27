import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

/* ---------- Line chart (pure SVG) ---------- */
export function LineChart({ data, labels, color = '#5b76f4', height = 220, invert = false }: {
  data: number[]; labels?: string[]; color?: string; height?: number; invert?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const w = 640;
  const h = height;
  const pad = { t: 16, r: 12, b: 24, l: 34 };
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const x = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(data.length - 1, 1);
  const y = (v: number) => pad.t + (1 - (v - min) / range) * (h - pad.t - pad.b);
  const path = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join(' ');
  const area = `${path} L${x(data.length - 1)},${h - pad.b} L${x(0)},${h - pad.b} Z`;
  const gridVals = [0, 0.5, 1].map((f) => min + f * range);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }} onMouseLeave={() => setHover(null)}>
      <defs>
        <linearGradient id={`lg-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridVals.map((v, i) => (
        <g key={i}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity="0.12" strokeDasharray="4 4" />
          <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity="0.5">{Math.round(v)}</text>
        </g>
      ))}
      <path d={area} fill={`url(#lg-${color.slice(1)})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r={hover === i ? 5 : 3} fill={color} stroke="white" strokeWidth={hover === i ? 2 : 0} />
          <rect x={x(i) - 14} y={0} width={28} height={h} fill="transparent" onMouseEnter={() => setHover(i)} />
          {labels && (i % Math.ceil(labels.length / 8) === 0 || i === labels.length - 1) && (
            <text x={x(i)} y={h - 6} textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.5">{labels[i]}</text>
          )}
        </g>
      ))}
      {hover !== null && (
        <g>
          <rect x={Math.min(Math.max(x(hover) - 44, 2), w - 92)} y={6} width="90" height="24" rx="6" fill="currentColor" fillOpacity="0.9" />
          <text x={Math.min(Math.max(x(hover), 47), w - 47)} y={22} textAnchor="middle" fontSize="11" fill="white" fontWeight="600">
            {labels?.[hover]}: {data[hover]}{invert ? ' ↑better' : ''}
          </text>
        </g>
      )}
    </svg>
  );
}

/* ---------- Bar chart (pure SVG) ---------- */
export function BarChart({ data, labels, colors }: { data: number[]; labels: string[]; colors?: string[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-3 h-44">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
          <div className="w-full flex items-end justify-center h-full">
            <div
              className="w-full max-w-10 rounded-t-lg transition-all duration-500 group-hover:opacity-80 relative"
              style={{ height: `${(v / max) * 100}%`, background: colors?.[i] ?? 'linear-gradient(180deg,#5b76f4,#3f55e6)', minHeight: 4 }}
            >
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{v.toLocaleString()}</span>
            </div>
          </div>
          <span className="text-[11px] text-center opacity-60 leading-tight truncate w-full">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Donut chart ---------- */
export function Donut({ value, size = 96, label }: { value: number; size?: number; label?: string }) {
  const color = value >= 80 ? '#00c979' : value >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 8} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="8" />
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 8} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${(value / 100) * 2 * Math.PI * (size / 2 - 8)} ${2 * Math.PI * (size / 2 - 8)}`} className="transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-bold text-lg" style={{ color }}>{value}</span>
        {label && <span className="text-[10px] opacity-60">{label}</span>}
      </div>
    </div>
  );
}

/* ---------- Sparkline for stat cards ---------- */
export function Spark({ data, color = '#00c979' }: { data: number[]; color?: string }) {
  const min = Math.min(...data); const max = Math.max(...data); const range = max - min || 1;
  const pts = data.map((v, i) => `${(i * 100) / (data.length - 1)},${28 - ((v - min) / range) * 24}`).join(' ');
  return (
    <svg viewBox="0 0 100 30" className="w-20 h-8">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Stat card ---------- */
export function StatCard({ icon, label, value, delta, spark, color = '#5b76f4' }: {
  icon: ReactNode; label: string; value: string | number; delta?: string; spark?: number[]; color?: string;
}) {
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-white/5 comfort:bg-comfort-card border border-black/5 dark:border-white/10 p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}1a`, color }}>{icon}</div>
        {spark && <Spark data={spark} color={color} />}
      </div>
      <div className="mt-3 text-2xl font-bold font-display">{value}</div>
      <div className="flex items-center gap-2 mt-0.5">
        <span className="text-sm opacity-60">{label}</span>
        {delta && <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full" style={{ color, background: `${color}1a` }}>{delta}</span>}
      </div>
    </div>
  );
}

/* ---------- Badge ---------- */
const badgeTones: Record<string, string> = {
  green: 'bg-accent-500/15 text-accent-600 dark:text-accent-400',
  red: 'bg-red-500/15 text-red-600 dark:text-red-400',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  blue: 'bg-primary-500/15 text-primary-600 dark:text-primary-400',
  gray: 'bg-black/10 dark:bg-white/10 opacity-70',
};
export function Badge({ tone = 'gray', children }: { tone?: string; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium capitalize ${badgeTones[tone] ?? badgeTones.gray}`}>{children}</span>;
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 comfort:bg-comfort-card border border-black/5 dark:border-white/10 p-6 shadow-2xl animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-lg">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Field ---------- */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium opacity-70 mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  'w-full rounded-lg border border-black/10 dark:border-white/15 comfort:border-black/15 bg-white/60 dark:bg-white/5 comfort:bg-white/40 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition';

export function PageHeader({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <p className="text-sm opacity-60 mt-0.5">{sub}</p>
      </div>
      {action}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="text-center py-14 opacity-50 text-sm">{text}</div>;
}

export function trendArrow(pos: number, prev: number) {
  if (pos < prev) return { icon: '▲', cls: 'text-accent-600 dark:text-accent-400', n: prev - pos };
  if (pos > prev) return { icon: '▼', cls: 'text-red-500', n: pos - prev };
  return { icon: '—', cls: 'opacity-40', n: 0 };
}
