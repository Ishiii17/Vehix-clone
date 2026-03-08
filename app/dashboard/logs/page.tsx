'use client';

import { useState, useRef, useEffect, useMemo } from 'react';

function useClickOutside(ref: React.RefObject<HTMLDivElement | null>, onClose: () => void) {
  const savedOnClose = useRef(onClose);

  useEffect(() => {
    savedOnClose.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) savedOnClose.current();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref]);
}
import { FaFileAlt } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';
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
  performedBy: string;
  performedByRole: string;
}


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


const ITEMS_PER_PAGE = 15;

export default function SystemLogsPage() {
  const [categoryFilter, setCategoryFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchLogs() {
      const { data, error } = await supabase
        .from('activity_log')
        .select('log_id, activity, timestamp, user_id, severity, category, status, users(first_name, last_name, email, user_roles(role_name))')
        .order('timestamp', { ascending: false })
        .limit(100);
      if (error) {
        console.error('fetchLogs error:', error.message);
      } else if (data) {
        const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
        const validSeverities = new Set(['Info', 'Warning', 'Error']);
        const validCategories = new Set(['Booking', 'Vehicle', 'Payment', 'User', 'System']);
        const validStatuses = new Set(['Success', 'Failed', 'Pending']);

        setLogs(data.map((entry: Record<string, unknown>, i) => {
          const ts = entry.timestamp
            ? new Date(String(entry.timestamp) + 'Z').toLocaleString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
            : '';
          const sev = capitalize(String(entry.severity ?? 'info'));
          const cat = capitalize(String(entry.category ?? 'system'));
          const st = capitalize(String(entry.status ?? 'success'));

          // Extract joined user + role
          const userObj = entry.users as { first_name: string | null; last_name: string | null; email: string | null; user_roles: { role_name: string } | null } | null;
          const fullName = userObj ? `${userObj.first_name ?? ''} ${userObj.last_name ?? ''}`.trim() : '';
          const performedBy = fullName || userObj?.email || 'System';
          const performedByRole = capitalize(userObj?.user_roles?.role_name ?? 'system');

          return {
            id: i + 1,
            timestamp: ts,
            severity: (validSeverities.has(sev) ? sev : 'Info') as Severity,
            category: (validCategories.has(cat) ? cat : 'System') as Category,
            action: String(entry.activity ?? 'activity'),
            status: (validStatuses.has(st) ? st : 'Success') as LogStatus,
            performedBy,
            performedByRole,
          };
        }));
      }
    }
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => logs.filter(log => {
    if (categoryFilter && log.category !== categoryFilter) return false;
    if (severityFilter && log.severity !== severityFilter) return false;
    if (statusFilter && log.status !== statusFilter) return false;
    return true;
  }), [categoryFilter, severityFilter, statusFilter, logs]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setCurrentPage(1); }, [categoryFilter, severityFilter, statusFilter]);

  const totalPages = Math.ceil(filteredLogs.length / ITEMS_PER_PAGE);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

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
                <th className="text-left px-5 py-3.5 text-sm font-semibold text-gray-500 uppercase tracking-wider">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-base">No logs match the selected filters.</td>
                </tr>
              ) : (
                paginatedLogs.map(log => (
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
                    <td className="px-5 py-4">
                      {log.performedByRole === 'Admin' ? (
                        <span className="text-sm font-medium text-gray-900">Admin</span>
                      ) : (
                        <>
                          <div className="text-sm font-medium text-gray-900">{log.performedBy}</div>
                          <div className="text-xs text-gray-400">{log.performedByRole}</div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {filteredLogs.length > 0 && (
            <div className="px-5 py-3.5 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing <span className="font-medium text-gray-700">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span>
                {' '}&ndash;{' '}
                <span className="font-medium text-gray-700">{Math.min(currentPage * ITEMS_PER_PAGE, filteredLogs.length)}</span>
                {' '}of{' '}
                <span className="font-medium text-gray-700">{filteredLogs.length}</span>
              </p>
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                    className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button key={page} onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors ${
                        currentPage === page ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                      }`}>
                      {page}
                    </button>
                  ))}
                  <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                    className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </RoleGuard>
  );
}
