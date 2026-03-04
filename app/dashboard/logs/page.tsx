'use client';

import { useState, useRef, useEffect, useMemo } from 'react';

// ─── Shared click-outside: single global listener delegates to all handlers ───
const _clickOutsideHandlers = new Set<(e: MouseEvent) => void>();

function _initGlobalClickListener() {
  if (typeof document === 'undefined') return;
  document.addEventListener('mousedown', (e) => {
    _clickOutsideHandlers.forEach((handler) => handler(e));
  });
}

let _clickListenerReady = false;

function useClickOutside(ref: React.RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    if (!_clickListenerReady) {
      _clickListenerReady = true;
      _initGlobalClickListener();
    }
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    _clickOutsideHandlers.add(handler);
    return () => { _clickOutsideHandlers.delete(handler); };
  }, []); // safe: ref is stable, setOpen setter from useState is stable
}
import { FaFileAlt } from 'react-icons/fa';
import RoleGuard from '../../components/dashboard/RoleGuard';

// Types
type Severity = 'Info' | 'Warning' | 'Error';
type Category = 'Booking' | 'Vehicle' | 'Payment' | 'User' | 'System';
type LogStatus = 'Success' | 'Failed' | 'Pending';

interface LogEntry {
  id: number;
  timestamp: string;
  severity: Severity;
  category: Category;
  action: string;
  status: LogStatus;
  entity: string;
}

// Sample data — 20 entries
const LOGS: LogEntry[] = [
  { id: 1, timestamp: 'Feb 13, 2026 14:32:10', severity: 'Info', category: 'Booking', action: 'booking.created', status: 'Success', entity: 'BK-20241' },
  { id: 2, timestamp: 'Feb 13, 2026 14:28:45', severity: 'Info', category: 'Booking', action: 'booking.confirmed', status: 'Success', entity: 'BK-20240' },
  { id: 3, timestamp: 'Feb 13, 2026 14:15:22', severity: 'Warning', category: 'Booking', action: 'booking.cancelled', status: 'Success', entity: 'BK-20238' },
  { id: 4, timestamp: 'Feb 13, 2026 13:58:03', severity: 'Info', category: 'Vehicle', action: 'vehicle.checked_out', status: 'Success', entity: 'VH-1042 (Toyota Camry)' },
  { id: 5, timestamp: 'Feb 13, 2026 13:45:11', severity: 'Info', category: 'Vehicle', action: 'vehicle.returned', status: 'Success', entity: 'VH-1039 (Honda Civic)' },
  { id: 6, timestamp: 'Feb 13, 2026 13:30:50', severity: 'Warning', category: 'Vehicle', action: 'vehicle.maintenance_scheduled', status: 'Pending', entity: 'VH-1035 (Ford Mustang)' },
  { id: 7, timestamp: 'Feb 13, 2026 13:12:33', severity: 'Info', category: 'Payment', action: 'payment.processed', status: 'Success', entity: 'PAY-88432' },
  { id: 8, timestamp: 'Feb 13, 2026 12:55:18', severity: 'Error', category: 'Payment', action: 'payment.failed', status: 'Failed', entity: 'PAY-88430' },
  { id: 9, timestamp: 'Feb 13, 2026 12:40:05', severity: 'Info', category: 'User', action: 'user.login', status: 'Success', entity: 'USR-4521' },
  { id: 10, timestamp: 'Feb 13, 2026 12:35:44', severity: 'Warning', category: 'User', action: 'user.password_reset', status: 'Success', entity: 'USR-4518' },
  { id: 11, timestamp: 'Feb 13, 2026 12:20:30', severity: 'Info', category: 'System', action: 'system.backup_completed', status: 'Success', entity: 'SYS-BACKUP-0213' },
  { id: 12, timestamp: 'Feb 13, 2026 12:05:12', severity: 'Error', category: 'System', action: 'system.email_failed', status: 'Failed', entity: 'SYS-EMAIL-0213' },
  { id: 13, timestamp: 'Feb 13, 2026 11:50:28', severity: 'Info', category: 'Booking', action: 'booking.updated', status: 'Success', entity: 'BK-20235' },
  { id: 14, timestamp: 'Feb 13, 2026 11:35:09', severity: 'Info', category: 'Vehicle', action: 'vehicle.registered', status: 'Success', entity: 'VH-1043 (Nissan Altima)' },
  { id: 15, timestamp: 'Feb 13, 2026 11:20:55', severity: 'Warning', category: 'Payment', action: 'payment.refund_initiated', status: 'Pending', entity: 'PAY-88428' },
  { id: 16, timestamp: 'Feb 13, 2026 11:05:41', severity: 'Info', category: 'User', action: 'user.registered', status: 'Success', entity: 'USR-4522' },
  { id: 17, timestamp: 'Feb 13, 2026 10:50:33', severity: 'Error', category: 'Booking', action: 'booking.payment_timeout', status: 'Failed', entity: 'BK-20233' },
  { id: 18, timestamp: 'Feb 13, 2026 10:35:19', severity: 'Info', category: 'System', action: 'system.cron_executed', status: 'Success', entity: 'SYS-CRON-0213' },
  { id: 19, timestamp: 'Feb 13, 2026 10:20:07', severity: 'Warning', category: 'Vehicle', action: 'vehicle.inspection_due', status: 'Pending', entity: 'VH-1030 (Hyundai Accent)' },
  { id: 20, timestamp: 'Feb 13, 2026 10:05:50', severity: 'Info', category: 'Payment', action: 'payment.processed', status: 'Success', entity: 'PAY-88425' },
];

// Styles
const SEVERITY_STYLES: Record<Severity, string> = {
  Info: 'bg-blue-50 text-blue-600 border border-blue-200',
  Warning: 'bg-amber-50 text-amber-600 border border-amber-200',
  Error: 'bg-red-50 text-red-600 border border-red-200',
};

const CATEGORY_STYLES: Record<Category, string> = {
  Booking: 'bg-blue-600 text-white',
  Vehicle: 'bg-teal-600 text-white',
  Payment: 'bg-violet-600 text-white',
  User: 'bg-amber-600 text-white',
  System: 'bg-slate-600 text-white',
};

const STATUS_STYLES: Record<LogStatus, string> = {
  Success: 'bg-green-50 text-green-600 border border-green-200',
  Failed: 'bg-red-50 text-red-600 border border-red-200',
  Pending: 'bg-yellow-50 text-yellow-600 border border-yellow-200',
};

// Color maps for dropdown indicators
const CATEGORY_DOT_COLORS: Record<string, string> = {
  Booking: 'bg-blue-600',
  Vehicle: 'bg-teal-600',
  Payment: 'bg-violet-600',
  User: 'bg-amber-600',
  System: 'bg-slate-600',
};

const SEVERITY_DOT_COLORS: Record<string, string> = {
  Info: 'bg-blue-400',
  Warning: 'bg-amber-400',
  Error: 'bg-red-400',
};

const STATUS_DOT_COLORS: Record<string, string> = {
  Success: 'bg-green-500',
  Failed: 'bg-red-500',
  Pending: 'bg-yellow-500',
};

// Active button styles when a filter is selected
const CATEGORY_BUTTON_STYLES: Record<string, string> = {
  Booking: 'border-blue-300 text-blue-700 bg-blue-50',
  Vehicle: 'border-teal-300 text-teal-700 bg-teal-50',
  Payment: 'border-violet-300 text-violet-700 bg-violet-50',
  User: 'border-amber-300 text-amber-700 bg-amber-50',
  System: 'border-slate-300 text-slate-700 bg-slate-50',
};

const SEVERITY_BUTTON_STYLES: Record<string, string> = {
  Info: 'border-blue-300 text-blue-700 bg-blue-50',
  Warning: 'border-amber-300 text-amber-700 bg-amber-50',
  Error: 'border-red-300 text-red-700 bg-red-50',
};

const STATUS_BUTTON_STYLES: Record<string, string> = {
  Success: 'border-green-300 text-green-700 bg-green-50',
  Failed: 'border-red-300 text-red-700 bg-red-50',
  Pending: 'border-yellow-300 text-yellow-700 bg-yellow-50',
};

// Reusable dropdown component
function FilterDropdown({ label, options, value, onChange, dotColors, buttonStyles }: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  dotColors?: Record<string, string>;
  buttonStyles?: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useClickOutside(ref, () => setOpen(false));

  const allLabel = `All ${label}`;
  const activeStyle = value && buttonStyles?.[value]
    ? buttonStyles[value]
    : value ? 'border-indigo-300 text-indigo-700 bg-indigo-50' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50';

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center justify-between gap-6 px-4 py-2.5 rounded-full border text-sm font-medium transition-colors ${activeStyle}`}
      >
        <span className="flex items-center gap-2">
          {value && dotColors?.[value] && <span className={`w-2.5 h-2.5 rounded-full ${dotColors[value]}`} />}
          {value || allLabel}
        </span>
        <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 min-w-[200px] py-1">
          <button
            onClick={() => { onChange(''); setOpen(false); }}
            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2.5 ${value === '' ? 'font-bold text-gray-900' : 'text-gray-600'}`}
          >
            {value === '' && <svg className="w-4 h-4 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
            {value !== '' && <span className="w-4" />}
            {allLabel}
          </button>
          {options.map(opt => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2.5 ${value === opt ? 'font-bold text-gray-900' : 'text-gray-600'}`}
            >
              {value === opt && <svg className="w-4 h-4 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              {value !== opt && <span className="w-4" />}
              {dotColors?.[opt] && <span className={`w-2.5 h-2.5 rounded-full ${dotColors[opt]}`} />}
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


export default function SystemLogsPage() {
  const [categoryFilter, setCategoryFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filteredLogs = useMemo(() => LOGS.filter(log => {
    if (categoryFilter && log.category !== categoryFilter) return false;
    if (severityFilter && log.severity !== severityFilter) return false;
    if (statusFilter && log.status !== statusFilter) return false;
    return true;
  }), [categoryFilter, severityFilter, statusFilter]);

  return (
    <RoleGuard requiredModule="system-logs">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">System Logs</h1>
            <p className="text-sm text-gray-500 mt-1">View system activity and audit logs</p>
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
            <FaFileAlt className="w-5 h-5 text-indigo-500" />
            <span className="text-2xl font-bold text-gray-900">{filteredLogs.length}</span>
            <span className="text-sm text-gray-500">Total Logs</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <FilterDropdown label="Categories" options={['Booking', 'Vehicle', 'Payment', 'User', 'System']} value={categoryFilter} onChange={setCategoryFilter} dotColors={CATEGORY_DOT_COLORS} buttonStyles={CATEGORY_BUTTON_STYLES} />
          <FilterDropdown label="Severities" options={['Info', 'Warning', 'Error']} value={severityFilter} onChange={setSeverityFilter} dotColors={SEVERITY_DOT_COLORS} buttonStyles={SEVERITY_BUTTON_STYLES} />
          <FilterDropdown label="Statuses" options={['Success', 'Failed', 'Pending']} value={statusFilter} onChange={setStatusFilter} dotColors={STATUS_DOT_COLORS} buttonStyles={STATUS_BUTTON_STYLES} />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full table-fixed">
            <colgroup>
              <col className="w-[22%]" />
              <col className="w-[10%]" />
              <col className="w-[12%]" />
              <col className="w-[24%]" />
              <col className="w-[12%]" />
              <col className="w-[20%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left px-5 py-3.5 text-sm font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                <th className="text-center px-3 py-3.5 text-sm font-semibold text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="text-center px-3 py-3.5 text-sm font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3.5 text-sm font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                <th className="text-center px-3 py-3.5 text-sm font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3.5 text-sm font-semibold text-gray-500 uppercase tracking-wider">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-base">No logs match the selected filters.</td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">{log.timestamp}</td>
                    <td className="px-3 py-4 text-center">
                      <span className={`inline-flex items-center justify-center min-w-[70px] px-3 py-1.5 rounded-md text-sm font-semibold ${SEVERITY_STYLES[log.severity]}`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <span className={`inline-flex items-center justify-center min-w-[80px] px-3 py-1.5 rounded-md text-sm font-semibold ${CATEGORY_STYLES[log.category]}`}>
                        {log.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm font-medium text-gray-900 font-mono">{log.action}</td>
                    <td className="px-3 py-4 text-center">
                      <span className={`inline-flex items-center justify-center gap-1.5 min-w-[80px] px-3 py-1.5 rounded-md text-sm font-semibold ${STATUS_STYLES[log.status]}`}>
                        <span className="text-[8px] leading-none">●</span>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">{log.entity}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </RoleGuard>
  );
}
