'use client';

import { useState } from 'react';
import { Voucher } from '../types';

interface Props {
    voucher: Voucher | null;
    onClose: () => void;
    onEdit: (voucher: Voucher) => void;
    onToggle: (voucher: Voucher, action: 'activate' | 'disable') => void;
    onDelete: (voucher: Voucher) => void;
}

const STATUS_CONFIG: Record<string, { gradient: string; dot: string; label: string; glow: string }> = {
    Active:   { gradient: 'from-emerald-500 to-teal-600', dot: 'bg-emerald-400', label: 'Active',   glow: 'shadow-emerald-500/20' },
    Expired:  { gradient: 'from-rose-500 to-red-600',     dot: 'bg-rose-400',    label: 'Expired',  glow: 'shadow-rose-500/20' },
    Disabled: { gradient: 'from-amber-500 to-orange-600', dot: 'bg-amber-400',   label: 'Disabled', glow: 'shadow-amber-500/20' },
};

export default function ViewVoucherModal({ voucher, onClose, onEdit, onToggle, onDelete }: Props) {
    const [copied, setCopied] = useState(false);

    if (!voucher) return null;

    const status = STATUS_CONFIG[voucher.status] ?? STATUS_CONFIG.Disabled;
    const usagePercent = voucher.limit > 0 ? Math.round((voucher.used / voucher.limit) * 100) : 0;
    const circumference = 2 * Math.PI * 36;
    const strokeOffset = circumference - (usagePercent / 100) * circumference;

    function copyCode() {
        navigator.clipboard.writeText(voucher!.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}>

                {/* ── Ticket Header ── */}
                <div className={`relative bg-gradient-to-br ${status.gradient} px-6 pt-6 pb-8 overflow-hidden`}>
                    {/* Decorative circles */}
                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full" />
                    <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-white/10 rounded-full" />

                    <div className="relative flex items-start justify-between">
                        <div>
                            <p className="text-white/70 text-xs font-medium uppercase tracking-widest mb-1">Promo Code</p>
                            <div className="flex items-center gap-2">
                                <h2 className="text-2xl font-bold text-white font-mono tracking-wider">{voucher.code}</h2>
                                <button onClick={copyCode}
                                    className="text-white/60 hover:text-white transition-colors cursor-pointer p-1" title="Copy code">
                                    {copied ? (
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                        <button onClick={onClose}
                            className="text-white/50 hover:text-white hover:bg-white/10 rounded-lg p-1.5 transition-all cursor-pointer" aria-label="Close">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Discount badge */}
                    <div className="mt-4 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2">
                        <span className="text-2xl font-extrabold text-white">{voucher.discount}</span>
                    </div>

                    {/* Status pill */}
                    <div className="absolute bottom-3 right-5">
                        <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                            <span className={`w-1.5 h-1.5 rounded-full ${status.dot} animate-pulse`} />
                            {status.label}
                        </span>
                    </div>
                </div>

                {/* Perforated edge */}
                <div className="relative h-4 bg-white">
                    <div className="absolute -top-2 left-0 right-0 flex justify-between px-2">
                        {Array.from({ length: 20 }).map((_, i) => (
                            <div key={i} className="w-2 h-4 bg-gray-100 rounded-full" />
                        ))}
                    </div>
                </div>

                {/* ── Body ── */}
                <div className="flex-1 overflow-y-auto px-6 pb-5 space-y-4">

                    {/* Date & Usage row */}
                    <div className="flex gap-3">
                        {/* Dates */}
                        <div className="flex-1 space-y-3">
                            <div className="bg-gray-50 rounded-xl p-3">
                                <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">Valid From</p>
                                <p className="text-sm font-semibold text-gray-800">{voucher.validFrom}</p>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-3">
                                <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">Valid Until</p>
                                <p className="text-sm font-semibold text-gray-800">{voucher.validUntil}</p>
                            </div>
                        </div>

                        {/* Usage ring */}
                        <div className="flex flex-col items-center justify-center bg-gray-50 rounded-xl px-4 py-3 min-w-[120px]">
                            <div className="relative w-20 h-20">
                                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                                    <circle cx="40" cy="40" r="36" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                                    <circle cx="40" cy="40" r="36" fill="none"
                                        stroke={usagePercent >= 90 ? '#ef4444' : usagePercent >= 60 ? '#f59e0b' : '#3b82f6'}
                                        strokeWidth="6" strokeLinecap="round"
                                        strokeDasharray={circumference} strokeDashoffset={strokeOffset}
                                        className="transition-all duration-700" />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-lg font-bold text-gray-900">{usagePercent}%</span>
                                </div>
                            </div>
                            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-1.5">
                                {voucher.used}/{voucher.limit} used
                            </p>
                        </div>
                    </div>

                    {/* Redemption history */}
                    {voucher.redemptionHistory && voucher.redemptionHistory.length > 0 && (
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <p className="text-sm font-semibold text-gray-700">Redemption History</p>
                                <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-full">{voucher.redemptionHistory.length}</span>
                            </div>
                            <div className="space-y-2">
                                {voucher.redemptionHistory.map((h, i) => (
                                    <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3.5 py-2.5 group hover:bg-gray-100 transition-colors">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                            <span className="text-xs font-bold text-blue-600">{h.customer.charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">{h.customer}</p>
                                            <p className="text-xs text-gray-400">{h.date} &middot; #{h.bookingId}</p>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900 flex-shrink-0">{h.discount}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {voucher.redemptionHistory && voucher.redemptionHistory.length === 0 && (
                        <div className="text-center py-4">
                            <p className="text-sm text-gray-400">No redemptions yet</p>
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
                <div className="flex-shrink-0 px-6 py-3.5 border-t border-gray-100 flex items-center gap-2">
                    <button onClick={() => { onEdit(voucher); onClose(); }}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 hover:bg-gray-800 text-white font-medium text-sm rounded-lg transition-colors cursor-pointer">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                    </button>
                    <button
                        onClick={() => onToggle(voucher, voucher.status === 'Disabled' ? 'activate' : 'disable')}
                        className={`flex items-center gap-1.5 px-3.5 py-2 font-medium text-sm rounded-lg transition-colors cursor-pointer ${
                            voucher.status === 'Disabled'
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-amber-500 hover:bg-amber-600 text-white'
                        }`}>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={
                                voucher.status === 'Disabled'
                                    ? 'M5 13l4 4L19 7'
                                    : 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636'
                            } />
                        </svg>
                        {voucher.status === 'Disabled' ? 'Activate' : 'Disable'}
                    </button>
                    <button onClick={() => onDelete(voucher)}
                        className="flex items-center gap-1.5 px-3.5 py-2 text-red-600 hover:bg-red-50 font-medium text-sm rounded-lg transition-colors cursor-pointer border border-red-200">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                    </button>
                    <div className="ml-auto">
                        <button onClick={onClose}
                            className="px-3.5 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 font-medium text-sm rounded-lg transition-colors cursor-pointer">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
