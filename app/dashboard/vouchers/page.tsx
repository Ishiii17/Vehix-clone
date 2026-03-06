'use client';

import { useState, useMemo, useEffect } from 'react';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';

interface RedemptionHistory {
    date: string;
    customer: string;
    bookingId: string;
    discount: string;
}

interface Voucher {
    id: string;
    code: string;
    discount: string;
    validFrom: string;
    validUntil: string;
    limit: number;
    used: number;
    status: 'Active' | 'Expired' | 'Disabled';
    redemptionHistory?: RedemptionHistory[];
}

interface CreateVoucherForm {
    promoCode: string;
    discountType: 'percentage' | 'fixed';
    discountValue: string;
    minRentalDuration: string;
    carType: string;
    startsOn: string;
    endsOn: string;
    maxUses: string;
}

const STATUS_COLORS: Record<string, string> = {
    Active: 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-sm',
    Expired: 'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-sm',
    Disabled: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm',
};

const CARD_GRADIENTS: Record<string, string> = {
    'Total Promotions': 'bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500',
    'Active Promotions': 'bg-gradient-to-br from-emerald-50 to-green-50 border-l-4 border-emerald-500',
    'Expired Promotions': 'bg-gradient-to-br from-rose-50 to-red-50 border-l-4 border-rose-500',
    'Disabled Promotions': 'bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-500',
};

export default function VouchersPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewVoucherModal, setViewVoucherModal] = useState<Voucher | null>(null);
    const [editVoucherModal, setEditVoucherModal] = useState<Voucher | null>(null);
    const [confirmationModal, setConfirmationModal] = useState<{ voucher: Voucher; action: 'activate' | 'disable' } | null>(null);
    const [formData, setFormData] = useState<CreateVoucherForm>({
        promoCode: '',
        discountType: 'percentage',
        discountValue: '',
        minRentalDuration: '3 days',
        carType: 'Sedan',
        startsOn: '',
        endsOn: '',
        maxUses: ''
    });
    const [isLoading, setIsLoading] = useState(true);
    const [vouchers, setVouchers] = useState<Voucher[]>([]);

    async function fetchVouchers() {
        setIsLoading(true);
        const { data, error } = await supabase
            .from('vouchers')
            .select('voucher_id, voucher_code, discount_type, discount_value, valid_from, valid_until, max_uses, times_used, status')
            .order('valid_until', { ascending: false });
        if (error) {
            console.error('fetchVouchers error:', error.message);
        } else if (data) {
            const formatDiscount = (type: string, value: number) => {
                if (type === 'percentage') return `${value}% Off`;
                return `₱${Number(value).toLocaleString()} Off`;
            };
            const formatDate = (d: string) => {
                if (!d) return '';
                return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            };
            const mapStatus = (s: string): 'Active' | 'Expired' | 'Disabled' => {
                if (s === 'active') return 'Active';
                if (s === 'expired') return 'Expired';
                return 'Disabled';
            };
            setVouchers(data.map((v: any) => ({
                id: v.voucher_id,
                code: v.voucher_code ?? '',
                discount: formatDiscount(v.discount_type, Number(v.discount_value)),
                validFrom: formatDate(v.valid_from),
                validUntil: formatDate(v.valid_until),
                limit: v.max_uses ?? 0,
                used: v.times_used ?? 0,
                status: mapStatus(v.status ?? ''),
                redemptionHistory: [],
            })));
        }
        setIsLoading(false);
    }

    useEffect(() => {
        fetchVouchers();
    }, []);

    const [saveError, setSaveError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    async function handleCreateVoucher() {
        setSaveError('');
        setIsSaving(true);
        try {
            const payload = {
                voucher_code: formData.promoCode.trim().toUpperCase(),
                discount_type: formData.discountType,
                discount_value: Number(formData.discountValue),
                valid_from: formData.startsOn || null,
                valid_until: formData.endsOn || null,
                max_uses: Number(formData.maxUses) || 0,
                times_used: 0,
                status: 'active',
            };
            console.log('Insert payload:', payload);
            const { error } = await supabase.from('vouchers').insert(payload);
            if (error) {
                console.error('Create voucher error:', error);
                setSaveError(error.message);
                return;
            }
            setIsModalOpen(false);
            setFormData({ promoCode: '', discountType: 'percentage', discountValue: '', minRentalDuration: '3 days', carType: 'Sedan', startsOn: '', endsOn: '', maxUses: '' });
            fetchVouchers();
        } catch (err: any) {
            console.error('Create voucher exception:', err);
            setSaveError(err?.message || 'Unexpected error');
        } finally {
            setIsSaving(false);
        }
    }

    async function handleEditVoucher(form: HTMLFormElement) {
        if (!editVoucherModal) return;
        const fd = new FormData(form);
        const discountType = fd.get('editDiscountType') as string;
        const { error } = await supabase.from('vouchers').update({
            voucher_code: (fd.get('editCode') as string).trim().toUpperCase(),
            discount_type: discountType,
            discount_value: Number(fd.get('editDiscountValue')),
            valid_from: fd.get('editStartsOn') as string,
            valid_until: fd.get('editEndsOn') as string,
            max_uses: Number(fd.get('editMaxUses')),
        }).eq('voucher_id', editVoucherModal.id);
        if (error) {
            console.error('Edit voucher error:', error.message);
            return;
        }
        setEditVoucherModal(null);
        fetchVouchers();
    }

    async function handleToggleVoucher() {
        if (!confirmationModal) return;
        const newStatus = confirmationModal.action === 'activate' ? 'active' : 'disabled';
        const { error } = await supabase.from('vouchers').update({ status: newStatus }).eq('voucher_id', confirmationModal.voucher.id);
        if (error) {
            console.error('Toggle voucher error:', error.message);
            return;
        }
        setConfirmationModal(null);
        setViewVoucherModal(null);
        fetchVouchers();
    }


    const { totalPromotions, activePromotions, expiredPromotions, disabledPromotions } = useMemo(() =>
        vouchers.reduce((acc, v) => {
            acc.totalPromotions++;
            if (v.status === 'Active') acc.activePromotions++;
            else if (v.status === 'Expired') acc.expiredPromotions++;
            else if (v.status === 'Disabled') acc.disabledPromotions++;
            return acc;
        }, { totalPromotions: 0, activePromotions: 0, expiredPromotions: 0, disabledPromotions: 0 })
    , [vouchers]);



    return (
        <RoleGuard requiredModule="vouchers">
        <div className="p-8 bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 min-h-screen">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in-up">
                {[
                    { title: 'Total Promotions', value: totalPromotions },
                    { title: 'Active Promotions', value: activePromotions },
                    { title: 'Expired Promotions', value: expiredPromotions },
                    { title: 'Disabled Promotions', value: disabledPromotions }
                ].map((card, index) => (
                    <div 
                        key={card.title}
                        className={`${CARD_GRADIENTS[card.title] ?? 'bg-white border-l-4 border-gray-300'} rounded-xl shadow-lg p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer`}
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="mb-3">
                            <h3 className="text-lg font-bold text-gray-700 tracking-wide">{card.title}</h3>
                        </div>
                        <p className="text-5xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                            {card.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Vouchers Table */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                {/* Header with Create Button */}
                <div className="p-6 bg-gradient-to-r from-slate-50 to-gray-50 flex justify-between items-center border-b border-gray-200">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-1">Voucher Management</h2>
                        <p className="text-sm text-gray-600">Manage and track all promotional vouchers</p>
                    </div>
                    <button 
                        onClick={() => { setSaveError(''); setIsSaving(false); setIsModalOpen(true); }}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105 group cursor-pointer"
                    >
                        <span className="text-l group-hover:rotate-90 transition-transform duration-300">+</span>
                        <span>Create Voucher</span>
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-50 to-slate-50 border-b-2 border-gray-200">
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Code</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Discount</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Valid From</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Valid Until</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Limit</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Used</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {vouchers.map((voucher, index) => (
                                <tr 
                                    key={voucher.id} 
                                    className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 group"
                                    style={{ animationDelay: `${(index + 5) * 100}ms` }}
                                >
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-gray-900 font-mono bg-gray-100 px-3 py-1 rounded-lg group-hover:bg-white transition-colors duration-200">
                                                {voucher.code}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                                            {voucher.discount}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-sm text-gray-700">                                
                                            <span>{voucher.validFrom}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <span>{voucher.validUntil}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="text-sm font-semibold text-gray-800">{voucher.limit}</span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[60px]">
                                                <div 
                                                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                                                    style={{ width: `${(voucher.used / voucher.limit) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-sm font-semibold text-gray-800">{voucher.used}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide ${STATUS_COLORS[voucher.status] ?? 'bg-gray-500 text-white'}`}>
                                            {voucher.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <button 
                                            onClick={() => setViewVoucherModal(voucher)}
                                            className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white font-semibold px-5 py-2 rounded-lg transition-all duration-200 text-sm shadow-md hover:shadow-lg hover:scale-105 cursor-pointer"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-slate-50 border-t border-gray-200">
                    <p className="text-sm text-gray-600 text-center">
                        Showing <span className="font-semibold text-gray-800">{vouchers.length}</span> voucher{vouchers.length !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Create Voucher Modal */}
            {isModalOpen && (
                <div 
                    className="fixed inset-0 bg-black/60  flex items-center justify-center z-50 p-4 animate-fade-in"
                    onClick={() => setIsModalOpen(false)}
                >
                    <div 
                        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-fade-in-up overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header - Fixed */}
                        <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between rounded-t-2xl shadow-lg">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-2 rounded-lg">
                                    <span className="text-2xl">🎫</span>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Create New Promo Code</h2>
                                    <p className="text-blue-100 text-sm">Fill in the details below to create a promotional voucher</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-white/80 hover:text-white transition-colors duration-200 hover:bg-white/20 rounded-full p-2 cursor-pointer"
                                aria-label="Close modal"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body - Scrollable */}
                        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-500" style={{
                            scrollbarWidth: 'thin',
                            scrollbarColor: '#9ca3af #f3f4f6'
                        }}>
                            {/* Section 1: Basic Information */}
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">📝</span>
                                    Basic Information
                                </h3>
                                
                                {/* Promo Code */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">
                                        Promo Code <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.promoCode}
                                        onChange={(e) => setFormData({ ...formData, promoCode: e.target.value.toUpperCase() })}
                                        placeholder="e.g., SUMMER20, NEWYEAR2025"
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400 font-mono font-semibold"
                                        required
                                    />
                                    <p className="text-xs text-gray-600 mt-1">💡 Use uppercase letters and numbers only</p>
                                </div>
                            </div>

                            {/* Section 2: Discount Details */}
                            <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 border border-emerald-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">💰</span>
                                    Discount Details
                                </h3>

                                {/* Discount Type */}
                                <div className="mb-4">
                                    <label className="block text-sm font-bold text-gray-900 mb-3">
                                        Discount Type <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                                            formData.discountType === 'percentage' 
                                                ? 'border-blue-500 bg-blue-50 shadow-md' 
                                                : 'border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/50'
                                        }`}>
                                            <input
                                                type="radio"
                                                name="discountType"
                                                checked={formData.discountType === 'percentage'}
                                                onChange={() => setFormData({ ...formData, discountType: 'percentage', discountValue: '' })}
                                                className="w-5 h-5 text-blue-600 cursor-pointer"
                                            />
                                            <div>
                                                <div className="font-semibold text-gray-900">Percentage</div>
                                                <div className="text-xs text-gray-600">% Off</div>
                                            </div>
                                        </label>
                                        <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                                            formData.discountType === 'fixed' 
                                                ? 'border-blue-500 bg-blue-50 shadow-md' 
                                                : 'border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/50'
                                        }`}>
                                            <input
                                                type="radio"
                                                name="discountType"
                                                checked={formData.discountType === 'fixed'}
                                                onChange={() => setFormData({ ...formData, discountType: 'fixed', discountValue: '' })}
                                                className="w-5 h-5 text-blue-600 cursor-pointer"
                                            />
                                            <div>
                                                <div className="font-semibold text-gray-900">Fixed Amount</div>
                                                <div className="text-xs text-gray-600">₱ Off</div>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                {/* Discount Value */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">
                                        Discount Value <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">
                                            {formData.discountType === 'percentage' ? '%' : '₱'}
                                        </span>
                                        <input
                                            type="number"
                                            value={formData.discountValue}
                                            onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                                            placeholder={formData.discountType === 'percentage' ? '20' : '1000'}
                                            className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
                                            min="0"
                                            max={formData.discountType === 'percentage' ? '100' : undefined}
                                            required
                                        />
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">
                                        {formData.discountType === 'percentage' 
                                            ? '💡 Enter a value between 0-100' 
                                            : '💡 Enter the fixed discount amount in pesos'}
                                    </p>
                                </div>
                            </div>

                            {/* Section 3: Requirements & Restrictions */}
                            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">⚙️</span>
                                    Requirements & Restrictions
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Minimum Rental Durations */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">
                                            <span className="flex items-center gap-1">
                                                ⏱️ Minimum Rental Duration
                                            </span>
                                        </label>
                                        <select
                                            value={formData.minRentalDuration}
                                            onChange={(e) => setFormData({ ...formData, minRentalDuration: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 bg-white cursor-pointer"
                                        >
                                            <option value="1 day">1 day</option>
                                            <option value="2 days">2 days</option>
                                            <option value="3 days">3 days</option>
                                            <option value="5 days">5 days</option>
                                            <option value="1 week">1 week</option>
                                            <option value="2 weeks">2 weeks</option>
                                        </select>
                                    </div>

                                    {/* Specific Car Type */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">
                                            <span className="flex items-center gap-1">
                                                🚗 Specific Car Type
                                            </span>
                                        </label>
                                        <select
                                            value={formData.carType}
                                            onChange={(e) => setFormData({ ...formData, carType: e.target.value })}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 bg-white cursor-pointer"
                                        >
                                            <option value="All Types">All Types</option>
                                            <option value="Sedan">Sedan</option>
                                            <option value="SUV">SUV</option>
                                            <option value="Van">Van</option>
                                            <option value="Pickup">Pickup</option>
                                            <option value="Hatchback">Hatchback</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Section 4: Validity & Usage */}
                            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">📅</span>
                                    Validity & Usage Limits
                                </h3>

                                {/* Validity Period */}
                                <div className="mb-4">
                                    <label className="block text-sm font-bold text-gray-900 mb-3">
                                        Validity Period <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-2">
                                                Starts On
                                            </label>
                                            <input
                                                type="date"
                                                value={formData.startsOn}
                                                onChange={(e) => setFormData({ ...formData, startsOn: e.target.value })}
                                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-2">
                                                Ends On
                                            </label>
                                            <input
                                                type="date"
                                                value={formData.endsOn}
                                                onChange={(e) => setFormData({ ...formData, endsOn: e.target.value })}
                                                min={formData.startsOn}
                                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-2">💡 End date must be after start date</p>
                                </div>

                                {/* Maximum Uses */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">
                                        <span className="flex items-center gap-1">
                                            🔢 Maximum Uses <span className="text-red-500">*</span>
                                        </span>
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.maxUses}
                                        onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                                        placeholder="10"
                                        min="1"
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
                                        required
                                    />
                                    <p className="text-xs text-gray-600 mt-1">💡 Total number of times this promo can be used</p>
                                </div>
                            </div>
                        </div>

                        {/* Error Message */}
                        {saveError && (
                            <div className="mx-6 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                                {saveError}
                            </div>
                        )}

                        {/* Modal Footer - Fixed */}
                        <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-t-2 border-gray-200 flex gap-3 rounded-b-2xl shadow-lg">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="flex-1 px-6 py-3.5 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-white hover:border-gray-400 transition-all duration-200 hover:shadow-md cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateVoucher}
                                disabled={isSaving}
                                className="flex-1 px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-[1.02] cursor-pointer disabled:opacity-50"
                            >
                                {isSaving ? 'Creating...' : '✓ Create Promo Code'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* View Voucher Details Modal */}
            {viewVoucherModal && (
                <div 
                    className="fixed inset-0 bg-black/60  flex items-center justify-center z-50 p-4 animate-fade-in"
                    onClick={() => setViewVoucherModal(null)}
                >
                    <div 
                        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-fade-in-up overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex-shrink-0 bg-white px-6 py-5 flex items-center justify-between border-b-2 border-gray-100">
                            <h2 className="text-3xl font-bold text-gray-900">Promo Code Details</h2>
                            <button
                                onClick={() => setViewVoucherModal(null)}
                                className="text-gray-400 hover:text-gray-600 transition-colors duration-200 hover:bg-gray-100 rounded-full p-2 cursor-pointer"
                                aria-label="Close modal"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body - Scrollable */}
                        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                            {/* Promo Code Information */}
                            <div className="space-y-4">
                                {/* Promo Code */}
                                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                                    <span className="text-base font-semibold text-gray-700">Promo Code</span>
                                    <span className="text-base font-bold text-gray-900 font-mono bg-gray-100 px-4 py-2 rounded-lg">
                                        {viewVoucherModal.code}
                                    </span>
                                </div>

                                {/* Discount */}
                                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                                    <span className="text-base font-semibold text-gray-700">Discount</span>
                                    <span className="text-base font-bold text-gray-900">
                                        {viewVoucherModal.discount}
                                    </span>
                                </div>

                                {/* Valid Period */}
                                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                                    <span className="text-base font-semibold text-gray-700">Valid</span>
                                    <span className="text-base font-medium text-gray-900 text-right">
                                        {viewVoucherModal.validFrom.replace(',', '')} - {viewVoucherModal.validUntil.replace(',', '')}
                                    </span>
                                </div>

                                {/* Max Uses */}
                                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                                    <span className="text-base font-semibold text-gray-700">Max Uses:</span>
                                    <span className="text-base font-bold text-gray-900">
                                        {viewVoucherModal.limit}
                                    </span>
                                </div>

                                {/* Used */}
                                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                                    <span className="text-base font-semibold text-gray-700">Used:</span>
                                    <span className="text-base font-bold text-gray-900">
                                        {viewVoucherModal.used}
                                    </span>
                                </div>

                                {/* Status */}
                                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                                    <span className="text-base font-semibold text-gray-700">Status</span>
                                    <span className={`inline-flex items-center px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wide ${STATUS_COLORS[viewVoucherModal.status] ?? 'bg-gray-500 text-white'}`}>
                                        {viewVoucherModal.status}
                                    </span>
                                </div>
                            </div>

                            {/* Redemption History */}
                            {viewVoucherModal.redemptionHistory && viewVoucherModal.redemptionHistory.length > 0 && (
                                <div className="space-y-4">
                                    <h3 className="text-xl font-bold text-gray-900 pt-2">Redemption History</h3>
                                    
                                    {/* Table */}
                                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="bg-gray-50 border-b border-gray-200">
                                                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Date</th>
                                                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Customer</th>
                                                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Booking ID</th>
                                                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Discount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {viewVoucherModal.redemptionHistory.map((history, index) => (
                                                    <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                                                        <td className="px-4 py-3 text-sm text-gray-900">{history.date}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-900">{history.customer}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-900 font-mono">{history.bookingId}</td>
                                                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">{history.discount}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer - Action Buttons */}
                        <div className="flex-shrink-0 bg-white px-6 py-4 border-t-2 border-gray-100 flex gap-3">
                            <button
                                onClick={() => {
                                    setEditVoucherModal(viewVoucherModal);
                                    setViewVoucherModal(null);
                                }}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm"
                            >
                                Edit
                            </button>
                            <button
                                onClick={() => {
                                    setConfirmationModal({
                                        voucher: viewVoucherModal,
                                        action: viewVoucherModal.status === 'Disabled' ? 'activate' : 'disable'
                                    });
                                }}
                                className={`px-4 py-2 font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm ${
                                    viewVoucherModal.status === 'Disabled' 
                                        ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                                        : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white'
                                }`}
                            >
                                {viewVoucherModal.status === 'Disabled' ? 'Activate' : 'Disable'}
                            </button>
                            <button
                                onClick={() => setViewVoucherModal(null)}
                                className="ml-auto px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Voucher Modal */}
            {editVoucherModal && (
                <div 
                    className="fixed inset-0 bg-black/60  flex items-center justify-center z-50 p-4 animate-fade-in"
                    onClick={() => setEditVoucherModal(null)}
                >
                    <div 
                        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-fade-in-up overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between rounded-t-2xl shadow-lg">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-2 rounded-lg">
                                    <span className="text-2xl">✏️</span>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Edit Promo Code</h2>
                                    <p className="text-blue-100 text-sm">Update the promotional voucher details</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setEditVoucherModal(null)}
                                className="text-white/80 hover:text-white transition-colors duration-200 hover:bg-white/20 rounded-full p-2 cursor-pointer"
                                aria-label="Close modal"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body - Scrollable */}
                        <form id="editVoucherForm" onSubmit={(e) => { e.preventDefault(); handleEditVoucher(e.currentTarget); }} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                            {/* Section 1: Basic Information */}
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">📝</span>
                                    Basic Information
                                </h3>

                                {/* Promo Code */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">
                                        Promo Code <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="editCode"
                                        defaultValue={editVoucherModal.code}
                                        placeholder="e.g., SUMMER20, NEWYEAR2025"
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400 font-mono font-semibold"
                                        required
                                    />
                                    <p className="text-xs text-gray-600 mt-1">💡 Use uppercase letters and numbers only</p>
                                </div>
                            </div>

                            {/* Section 2: Discount Details */}
                            <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 border border-emerald-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">💰</span>
                                    Discount Details
                                </h3>

                                {/* Discount Type */}
                                <div className="mb-4">
                                    <label className="block text-sm font-bold text-gray-900 mb-3">
                                        Discount Type <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <label className="flex items-center gap-3 p-4 border-2 border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/50 rounded-lg cursor-pointer transition-all duration-200">
                                            <input
                                                type="radio"
                                                name="editDiscountType"
                                                value="percentage"
                                                defaultChecked={editVoucherModal.discount.includes('%')}
                                                className="w-5 h-5 text-blue-600 cursor-pointer"
                                            />
                                            <div>
                                                <div className="font-semibold text-gray-900">Percentage</div>
                                                <div className="text-xs text-gray-600">% Off</div>
                                            </div>
                                        </label>
                                        <label className="flex items-center gap-3 p-4 border-2 border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/50 rounded-lg cursor-pointer transition-all duration-200">
                                            <input
                                                type="radio"
                                                name="editDiscountType"
                                                value="fixed"
                                                defaultChecked={editVoucherModal.discount.includes('₱')}
                                                className="w-5 h-5 text-blue-600 cursor-pointer"
                                            />
                                            <div>
                                                <div className="font-semibold text-gray-900">Fixed Amount</div>
                                                <div className="text-xs text-gray-600">₱ Off</div>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                {/* Discount Value */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">
                                        Discount Value <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">
                                            {editVoucherModal.discount.includes('%') ? '%' : '₱'}
                                        </span>
                                        <input
                                            type="number"
                                            name="editDiscountValue"
                                            defaultValue={editVoucherModal.discount.replace(/[^0-9]/g, '')}
                                            placeholder="20"
                                            className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
                                            min="0"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Validity & Usage */}
                            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">📅</span>
                                    Validity & Usage Limits
                                </h3>

                                {/* Validity Period */}
                                <div className="mb-4">
                                    <label className="block text-sm font-bold text-gray-900 mb-3">
                                        Validity Period <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-2">
                                                Starts On
                                            </label>
                                            <input
                                                type="date"
                                                name="editStartsOn"
                                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-2">
                                                Ends On
                                            </label>
                                            <input
                                                type="date"
                                                name="editEndsOn"
                                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Maximum Uses */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-2">
                                        <span className="flex items-center gap-1">
                                            🔢 Maximum Uses <span className="text-red-500">*</span>
                                        </span>
                                    </label>
                                    <input
                                        type="number"
                                        name="editMaxUses"
                                        defaultValue={editVoucherModal.limit}
                                        placeholder="10"
                                        min="1"
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
                                        required
                                    />
                                    <p className="text-xs text-gray-600 mt-1">💡 Total number of times this promo can be used</p>
                                </div>
                            </div>
                        </form>

                        {/* Modal Footer */}
                        <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 border-t-2 border-gray-200 flex gap-3 rounded-b-2xl shadow-lg">
                            <button
                                onClick={() => setEditVoucherModal(null)}
                                className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-white hover:border-gray-400 transition-all duration-200 hover:shadow-md cursor-pointer text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="editVoucherForm"
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-[1.02] cursor-pointer text-sm"
                            >
                                Update
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {confirmationModal && (
                <div 
                    className="fixed inset-0 bg-black/60  flex items-center justify-center z-[60] p-4 animate-fade-in"
                    onClick={() => setConfirmationModal(null)}
                >
                    <div 
                        className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-fade-in-up overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className={`px-6 py-5 flex items-center gap-4 ${
                            confirmationModal.action === 'activate' 
                                ? 'bg-gradient-to-r from-green-500 to-green-600' 
                                : 'bg-gradient-to-r from-amber-500 to-orange-500'
                        }`}>
                            <div className="bg-white/20 p-3 rounded-full">
                                <span className="text-3xl">
                                    {confirmationModal.action === 'activate' ? '✅' : '⚠️'}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">
                                    {confirmationModal.action === 'activate' ? 'Activate Voucher' : 'Disable Voucher'}
                                </h2>
                                <p className="text-white/90 text-sm">Please confirm your action</p>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="px-6 py-6">
                            <p className="text-gray-700 text-base mb-4">
                                Are you sure you want to <span className="font-bold">
                                    {confirmationModal.action}
                                </span> the promo code{' '}
                                <span className="font-mono font-bold bg-gray-100 px-2 py-1 rounded">
                                    {confirmationModal.voucher.code}
                                </span>?
                            </p>
                            {confirmationModal.action === 'disable' && (
                                <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                                    <p className="text-sm text-amber-800">
                                        <span className="font-semibold">Note:</span> Disabling this voucher will prevent customers from using it until it's activated again.
                                    </p>
                                </div>
                            )}
                            {confirmationModal.action === 'activate' && (
                                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                                    <p className="text-sm text-green-800">
                                        <span className="font-semibold">Note:</span> Activating this voucher will make it available for customers to use.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex gap-3">
                            <button
                                onClick={() => setConfirmationModal(null)}
                                className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-white hover:border-gray-400 transition-all duration-200 cursor-pointer text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleToggleVoucher}
                                className={`flex-1 px-4 py-2 font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm ${
                                    confirmationModal.action === 'activate'
                                        ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                                        : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white'
                                }`}
                            >
                                {confirmationModal.action === 'activate' ? 'Activate' : 'Disable'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </RoleGuard>
    );
}
