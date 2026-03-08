'use client';

import { useState } from 'react';
import { CreateVoucherForm } from '../types';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    formData: CreateVoucherForm;
    setFormData: React.Dispatch<React.SetStateAction<CreateVoucherForm>>;
    onSubmit: () => void;
    isSaving: boolean;
    saveError: string;
    existingCodes: string[];
}

type FieldErrors = Partial<Record<keyof CreateVoucherForm, string>>;

export default function CreateVoucherModal({ isOpen, onClose, formData, setFormData, onSubmit, isSaving, saveError, existingCodes }: Props) {
    const [errors, setErrors] = useState<FieldErrors>({});
    const [touched, setTouched] = useState<Partial<Record<keyof CreateVoucherForm, boolean>>>({});

    if (!isOpen) return null;

    const today = new Date().toISOString().split('T')[0];

    function validate(data: CreateVoucherForm): FieldErrors {
        const errs: FieldErrors = {};
        if (!data.promoCode.trim()) errs.promoCode = 'Promo code is required';
        else if (existingCodes.includes(data.promoCode.trim().toUpperCase())) errs.promoCode = 'This promo code already exists';

        if (!data.discountValue || Number(data.discountValue) <= 0) errs.discountValue = 'Discount value must be greater than 0';
        else if (data.discountType === 'percentage' && Number(data.discountValue) > 100) errs.discountValue = 'Percentage cannot exceed 100';

        if (!data.startsOn) errs.startsOn = 'Start date is required';
        else if (data.startsOn < today) errs.startsOn = 'Start date cannot be in the past';

        if (!data.endsOn) errs.endsOn = 'End date is required';
        else if (data.endsOn < today) errs.endsOn = 'End date cannot be in the past';
        else if (data.startsOn && data.endsOn < data.startsOn) errs.endsOn = 'End date must be after start date';

        if (!data.maxUses || Number(data.maxUses) < 1) errs.maxUses = 'Maximum uses must be at least 1';
        return errs;
    }

    function handleFieldChange(field: keyof CreateVoucherForm, value: string) {
        const updated = { ...formData, [field]: value };
        setFormData(updated);
        if (touched[field]) {
            const newErrors = validate(updated);
            setErrors(prev => ({ ...prev, [field]: newErrors[field] }));
        }
    }

    function handleBlur(field: keyof CreateVoucherForm) {
        setTouched(prev => ({ ...prev, [field]: true }));
        const newErrors = validate(formData);
        setErrors(prev => ({ ...prev, [field]: newErrors[field] }));
    }

    function handleSubmit() {
        setTouched({ promoCode: true, discountValue: true, startsOn: true, endsOn: true, maxUses: true, discountType: true });
        const validationErrors = validate(formData);
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;
        onSubmit();
    }

    const fieldClass = (field: keyof CreateVoucherForm) =>
        touched[field] && errors[field]
            ? 'border-red-300 bg-red-50/40 focus:ring-red-400 focus:border-red-400'
            : 'border-gray-200 bg-white focus:ring-blue-500 focus:border-blue-400';

    const ErrorMsg = ({ field }: { field: keyof CreateVoucherForm }) =>
        touched[field] && errors[field] ? (
            <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors[field]}
            </p>
        ) : null;

    // Live preview
    const previewDiscount = formData.discountValue
        ? formData.discountType === 'percentage'
            ? `${formData.discountValue}% Off`
            : `₱${Number(formData.discountValue).toLocaleString()} Off`
        : '—';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}>

                {/* ── Ticket Header with live preview ── */}
                <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 px-6 pt-6 pb-8 overflow-hidden">
                    {/* Decorative circles */}
                    <div className="absolute -top-8 -right-8 w-28 h-28 bg-white/10 rounded-full" />
                    <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full" />
                    <div className="absolute top-4 right-20 w-3 h-3 bg-white/20 rounded-full" />

                    <div className="relative flex items-start justify-between">
                        <div>
                            <p className="text-white/60 text-xs font-medium uppercase tracking-widest mb-1">New Promo Code</p>
                            <h2 className="text-2xl font-bold text-white font-mono tracking-wider min-h-[32px]">
                                {formData.promoCode || <span className="text-white/30">CODE</span>}
                            </h2>
                        </div>
                        <button onClick={onClose}
                            className="text-white/50 hover:text-white hover:bg-white/10 rounded-lg p-1.5 transition-all cursor-pointer" aria-label="Close">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Live discount preview */}
                    <div className="mt-3 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2">
                        <span className="text-xl font-extrabold text-white">{previewDiscount}</span>
                    </div>

                    {/* Date preview */}
                    {(formData.startsOn || formData.endsOn) && (
                        <div className="absolute bottom-3 right-5">
                            <span className="text-white/50 text-xs font-medium">
                                {formData.startsOn ? new Date(formData.startsOn + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '...'} — {formData.endsOn ? new Date(formData.endsOn + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '...'}
                            </span>
                        </div>
                    )}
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
                <div className="flex-1 overflow-y-auto px-6 pb-5 space-y-4">

                    {/* Promo Code */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                            Promo Code <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <input type="text" value={formData.promoCode}
                                onChange={(e) => handleFieldChange('promoCode', e.target.value.toUpperCase())}
                                onBlur={() => handleBlur('promoCode')}
                                placeholder="e.g. SUMMER20"
                                className={`w-full pl-9 pr-3.5 py-2.5 border rounded-lg text-sm text-gray-900 placeholder-gray-400 font-mono font-medium transition-all ${fieldClass('promoCode')}`} />
                        </div>
                        <ErrorMsg field="promoCode" />
                        {!(touched.promoCode && errors.promoCode) && (
                            <p className="text-xs text-gray-400 mt-1.5">Uppercase letters and numbers only</p>
                        )}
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
                                <button key={type} type="button"
                                    onClick={() => { setFormData({ ...formData, discountType: type, discountValue: '' }); setErrors(prev => ({ ...prev, discountValue: undefined })); }}
                                    className={`py-2 px-3 rounded-md text-sm font-medium transition-all cursor-pointer ${
                                        formData.discountType === type
                                            ? 'bg-white text-gray-900 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}>
                                    {type === 'percentage' ? 'Percentage (%)' : 'Fixed Amount (₱)'}
                                </button>
                            ))}
                        </div>

                        {/* Value */}
                        <div>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-semibold">
                                    {formData.discountType === 'percentage' ? '%' : '₱'}
                                </span>
                                <input type="number" value={formData.discountValue}
                                    onChange={(e) => handleFieldChange('discountValue', e.target.value)}
                                    onBlur={() => handleBlur('discountValue')}
                                    placeholder={formData.discountType === 'percentage' ? '20' : '1000'}
                                    className={`w-full pl-9 pr-3.5 py-2.5 border rounded-lg text-sm text-gray-900 placeholder-gray-400 transition-all ${fieldClass('discountValue')}`}
                                    min="1" max={formData.discountType === 'percentage' ? '100' : undefined} />
                            </div>
                            <ErrorMsg field="discountValue" />
                            {!(touched.discountValue && errors.discountValue) && (
                                <p className="text-xs text-gray-400 mt-1.5">
                                    {formData.discountType === 'percentage' ? 'Value between 1 and 100' : 'Fixed discount in pesos'}
                                </p>
                            )}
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
                                <input type="date" value={formData.startsOn} min={today}
                                    onChange={(e) => {
                                        handleFieldChange('startsOn', e.target.value);
                                        if (formData.endsOn && e.target.value > formData.endsOn) handleFieldChange('endsOn', '');
                                    }}
                                    onBlur={() => handleBlur('startsOn')}
                                    className={`w-full px-3 py-2.5 border rounded-lg text-sm text-gray-900 transition-all cursor-pointer ${fieldClass('startsOn')}`} />
                                <ErrorMsg field="startsOn" />
                            </div>
                            <div>
                                <label className="block text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-1.5">End Date <span className="text-red-400">*</span></label>
                                <input type="date" value={formData.endsOn} min={formData.startsOn || today}
                                    onChange={(e) => handleFieldChange('endsOn', e.target.value)}
                                    onBlur={() => handleBlur('endsOn')}
                                    className={`w-full px-3 py-2.5 border rounded-lg text-sm text-gray-900 transition-all cursor-pointer ${fieldClass('endsOn')}`} />
                                <ErrorMsg field="endsOn" />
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
                        <input type="number" value={formData.maxUses}
                            onChange={(e) => handleFieldChange('maxUses', e.target.value)}
                            onBlur={() => handleBlur('maxUses')}
                            placeholder="e.g. 50" min="1"
                            className={`w-full px-3.5 py-2.5 border rounded-lg text-sm text-gray-900 placeholder-gray-400 transition-all ${fieldClass('maxUses')}`} />
                        <ErrorMsg field="maxUses" />
                        {!(touched.maxUses && errors.maxUses) && (
                            <p className="text-xs text-gray-400 mt-1.5">How many times this code can be redeemed</p>
                        )}
                    </div>
                </div>

                {/* ── Server Error ── */}
                {saveError && (
                    <div className="mx-6 mb-1 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {saveError}
                    </div>
                )}

                {/* ── Footer ── */}
                <div className="flex-shrink-0 px-6 py-3.5 border-t border-gray-100 flex items-center gap-2">
                    <button onClick={onClose}
                        className="flex-1 px-4 py-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 font-medium text-sm rounded-lg transition-colors cursor-pointer">
                        Cancel
                    </button>
                    <button onClick={handleSubmit} disabled={isSaving}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium text-sm rounded-lg transition-all shadow-sm hover:shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        {isSaving ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Creating...
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Create Promo Code
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
