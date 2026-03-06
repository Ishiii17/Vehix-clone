'use client';

import { FaArrowUp, FaArrowDown, FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

// ─── MetricCard ─────────────────────────────────────────────

export function MetricCard({ label, value, subtitle, change, icon: Icon, iconColor = 'text-primary bg-primary/10' }: {
  label: string; value: string | number; subtitle?: string; change?: number;
  icon?: React.ComponentType<{ className?: string }>; iconColor?: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          {change !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-bold mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? <FaArrowUp className="w-2.5 h-2.5" /> : <FaArrowDown className="w-2.5 h-2.5" />}
              {Math.abs(change)}% vs last period
            </div>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl ${iconColor} flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SectionCard ────────────────────────────────────────────

export function SectionCard({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-bold text-gray-900">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

// ─── ToggleSwitch ───────────────────────────────────────────

export function ToggleSwitch({ options, value, onChange }: { options: { key: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
      {options.map(o => (
        <button key={o.key} onClick={() => onChange(o.key)}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${value === o.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ─── DualBarChart ───────────────────────────────────────────

export function DualBarChart({ data, maxVal, labelKey, primaryKey, secondaryKey, primaryLabel, secondaryLabel, height = 'h-48', formatTooltip }: {
  data: Record<string, unknown>[]; maxVal: number; labelKey: string; primaryKey: string;
  secondaryKey?: string; primaryLabel?: string; secondaryLabel?: string;
  height?: string; formatTooltip?: (v: number) => string;
}) {
  const fmt = formatTooltip || ((v: number) => String(v));
  return (
    <div>
      <div className={`${height} flex items-stretch gap-1.5`}>
        {data.map((item, idx) => {
          const pVal = Number(item[primaryKey]);
          const sVal = secondaryKey ? Number(item[secondaryKey]) : 0;
          const pPct = Math.max((pVal / maxVal) * 100, 2);
          const sPct = secondaryKey ? Math.max((sVal / maxVal) * 100, 2) : 0;
          return (
            <div key={idx} className="flex-1 flex flex-col items-center group relative">
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 shadow-lg">
                {fmt(pVal)}
                {secondaryKey && <span className="text-gray-400 ml-1">vs {fmt(sVal)}</span>}
              </div>
              <div className="w-full flex-1 flex items-end justify-center gap-0.5">
                <div
                  className="flex-1 bg-primary rounded-t-md hover:bg-primary/90 transition-all cursor-pointer"
                  style={{ height: `${pPct}%`, minHeight: '4px' }}
                />
                {secondaryKey && (
                  <div
                    className="flex-1 bg-gray-300 rounded-t-md hover:bg-gray-400 transition-all cursor-pointer"
                    style={{ height: `${sPct}%`, minHeight: '4px' }}
                  />
                )}
              </div>
              <span className="text-[10px] text-gray-500 mt-1.5 font-medium shrink-0">{String(item[labelKey])}</span>
            </div>
          );
        })}
      </div>
      {secondaryKey && primaryLabel && (
        <div className="flex items-center justify-center gap-4 mt-3">
          <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-primary" /><span className="text-xs text-gray-500">{primaryLabel}</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-gray-300" /><span className="text-xs text-gray-500">{secondaryLabel}</span></div>
        </div>
      )}
    </div>
  );
}

// ─── HorizontalBar ──────────────────────────────────────────

export function HorizontalBar({ label, value, maxVal, rank, suffix }: { label: string; value: number; maxVal: number; rank: number; suffix?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">{rank}</span>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline mb-1">
          <span className="text-sm font-medium text-gray-800 truncate">{label}</span>
          <span className="text-xs font-bold text-gray-900 ml-2 shrink-0">{suffix || value}</span>
        </div>
        <div className="bg-gray-100 rounded-full h-2">
          <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${(value / maxVal) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── StarRating ─────────────────────────────────────────────

export function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        if (star <= Math.floor(rating)) return <FaStar key={star} className="w-3.5 h-3.5 text-yellow-400" />;
        if (star === Math.ceil(rating) && rating % 1 !== 0) return <FaStarHalfAlt key={star} className="w-3.5 h-3.5 text-yellow-400" />;
        return <FaRegStar key={star} className="w-3.5 h-3.5 text-gray-300" />;
      })}
    </div>
  );
}

// ─── DonutChart ─────────────────────────────────────────────

export function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((a, b) => a + b.value, 0);
  const gradientParts = segments.reduce<{ parts: string[]; cum: number }>((acc, s) => {
    const start = acc.cum;
    const end = acc.cum + (s.value / total) * 100;
    acc.parts.push(`${s.color} ${start}% ${end}%`);
    acc.cum = end;
    return acc;
  }, { parts: [], cum: 0 }).parts;

  return (
    <div className="flex items-center gap-5">
      <div className="relative w-28 h-28 shrink-0">
        <div
          className="w-full h-full rounded-full"
          style={{ background: `conic-gradient(${gradientParts.join(', ')})` }}
        />
        <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
          <span className="text-lg font-bold text-gray-900">{total}</span>
        </div>
      </div>
      <div className="space-y-2 flex-1">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-sm text-gray-700">{s.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-900">{s.value}</span>
              <span className="text-xs text-gray-400">({Math.round(s.value / total * 100)}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
