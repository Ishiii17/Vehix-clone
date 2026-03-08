'use client';

import { useState } from 'react';
import { Voucher } from '../types';

interface Props {
    voucher: Voucher | null;
    onClose: () => void;
    onSubmit: (form: HTMLFormElement) => void;
}

export default function EditVoucherModal({ voucher, onClose, onSubmit }: Props) {
    const [discountType, setDiscountType] = useState(voucher?.rawDiscountType ?? 'percentage');

    if (!voucher) return null;

    const previewDiscount = voucher.rawDiscountValue
        ? discountType === 'percentage'
            ? `${voucher.rawDiscountValue}% Off`
            : `₱${Number(voucher.rawDiscountValue).toLocaleString()} Off`
        : '—';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}>

                {/* ── Ticket Header ── */}
                <div className="relative bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 px-6 pt-6 pb-8 overflow-hidden">
                    {/* Decorative circles */}
                    <div className="absolute -top-8 -right-8 w-28 h-28 bg-white/10 rounded-full" />
                    <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full" />
                    <div className="absolute top-4 right-20 w-3 h-3 bg-white/20 rounded-full" />

                    <div className="relative flex items-start justify-between">
                        <div>
                            <p className="text-white/60 text-xs font-medium uppercase tracking-widest mb-1">Editing</p>
                            <h2 className="text-2xl font-bold text-white font-mono tracking-wider">{voucher.code}</h2>
                        </div>
                        <button onClick={onClose}
                            className="text-white/50 hover:text-white hover:bg-white/10 rounded-lg p-1.5 transition-all cursor-pointer" aria-label="Close">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Current discount */}
                    <div className="mt-3 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2">
                        <span className="text-xl font-extrabold text-white">{previewDiscount}</span>
                    </div>

                    {/* Status pill */}
                    <div className="absolute bottom-3 right-5">
                        <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Editing
                        </span>
                    </div>
                </div>

                {/* Perforated edge */}
                <div className="relative h-4 bg-white flex-shrink-0">
                    <div className="absolute -top-2 left-0 right-0 flex justify-between px-2">
                        {Array.from({ length: 20 }).map((_, i) => (
                            <div key={i} className="w-2 h-4 bg-gray-100 rounded-full" />
                        ))}
                    </div>
                </div>

                {/* ── Body ── */}
                <form id="editVoucherForm"
                    onSubmit={(e) => { e.preventDefault(); onSubmit(e.currentTarget); }}
                    className="flex-1 overflow-y-auto px-6 pb-5 space-y-4">

                    {/* Promo Code */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                            Promo Code <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <input type="text" name="editCode" defaultValue={voucher.code}
                                placeholder="e.g. SUMMER20"
                                className="w-full pl-9 pr-3.5 py-2.5 border border-gray-200 bg-white rounded-lg text-sm text-gray-900 placeholder-gray-400 font-mono font-medium transition-all focus:ring-blue-500 focus:border-blue-400" required />
                        </div>
                        <p className="text-xs text-gray-400 mt-1.5">Uppercase letters and numbers only</p>
                    </div>

                    {/* ── Discount ── */}
                    <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50/50">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-sm font-semibold text-gray-700">Discount</p>
                        </div>

                        {/* Type toggle */}
                        <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-lg">
                            {(['percentage', 'fixed'] as const).map((type) => (
                                <label key={type}
                                    className={`flex items-center justify-center py-2 px-3 rounded-md text-sm font-medium transition-all cursor-pointer ${
                                        discountType === type
                                            ? 'bg-white text-gray-900 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}>
                                    <input type="radio" name="editDiscountType" value={type}
                                        checked={discountType === type}
                                        onChange={() => setDiscountType(type)}
                                        className="sr-only" />
                                    {type === 'percentage' ? 'Percentage (%)' : 'Fixed Amount (₱)'}
                                </label>
                            ))}
                        </div>

                        {/* Value */}
                        <div>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-semibold">
                                    {discountType === 'percentage' ? '%' : '₱'}
                                </span>
                                <input type="number" name="editDiscountValue"
                                    defaultValue={voucher.rawDiscountValue}
                                    placeholder="20"
                                    className="w-full pl-9 pr-3.5 py-2.5 border border-gray-200 bg-white rounded-lg text-sm text-gray-900 placeholder-gray-400 transition-all focus:ring-blue-500 focus:border-blue-400"
                                    min="1" max={discountType === 'percentage' ? '100' : undefined} required />
                            </div>
                            <p className="text-xs text-gray-400 mt-1.5">
                                {discountType === 'percentage' ? 'Value between 1 and 100' : 'Fixed discount in pesos'}
                            </p>
                        </div>
                    </div>

                    {/* ── Validity Period ── */}
                    <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50/50">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm font-semibold text-gray-700">Validity Period</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-1.5">Start Date <span className="text-red-400">*</span></label>
                                <input type="date" name="editStartsOn" defaultValue={voucher.rawValidFrom}
                                    className="w-full px-3 py-2.5 border border-gray-200 bg-white rounded-lg text-sm text-gray-900 transition-all cursor-pointer focus:ring-blue-500 focus:border-blue-400" required />
                            </div>
                            <div>
                                <label className="block text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-1.5">End Date <span className="text-red-400">*</span></label>
                                <input type="date" name="editEndsOn" defaultValue={voucher.rawValidUntil}
                                    className="w-full px-3 py-2.5 border border-gray-200 bg-white rounded-lg text-sm text-gray-900 transition-all cursor-pointer focus:ring-blue-500 focus:border-blue-400" required />
                            </div>
                        </div>
                    </div>

                    {/* ── Usage Limit ── */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                            <span className="flex items-center gap-2">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                                </svg>
                                Maximum Uses <span className="text-red-400">*</span>
                            </span>
                        </label>
                        <input type="number" name="editMaxUses" defaultValue={voucher.limit}
                            placeholder="10" min="1"
                            className="w-full px-3.5 py-2.5 border border-gray-200 bg-white rounded-lg text-sm text-gray-900 placeholder-gray-400 transition-all focus:ring-blue-500 focus:border-blue-400" required />
                        <p className="text-xs text-gray-400 mt-1.5">How many times this code can be redeemed</p>
                    </div>
                </form>

                {/* ── Footer ── */}
                <div className="flex-shrink-0 px-6 py-3.5 border-t border-gray-100 flex items-center gap-2">
                    <button onClick={onClose}
                        className="flex-1 px-4 py-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 font-medium text-sm rounded-lg transition-colors cursor-pointer">
                        Cancel
                    </button>
                    <button type="submit" form="editVoucherForm"
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-medium text-sm rounded-lg transition-all shadow-sm hover:shadow-md cursor-pointer">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
