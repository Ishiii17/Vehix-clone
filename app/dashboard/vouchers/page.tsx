'use client';

import { useState, useMemo, useEffect } from 'react';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';
import { logActivity } from '../../lib/logActivity';
import { Voucher, CreateVoucherForm, STATUS_COLORS } from './types';
import CreateVoucherModal from './components/CreateVoucherModal';
import ViewVoucherModal from './components/ViewVoucherModal';
import EditVoucherModal from './components/EditVoucherModal';

const CARD_GRADIENTS: Record<string, string> = {
    'Total Promotions': 'bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500',
    'Active Promotions': 'bg-gradient-to-br from-emerald-50 to-green-50 border-l-4 border-emerald-500',
    'Expired Promotions': 'bg-gradient-to-br from-rose-50 to-red-50 border-l-4 border-rose-500',
    'Disabled Promotions': 'bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-500',
};

const ITEMS_PER_PAGE = 10;

export default function VouchersPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewVoucherModal, setViewVoucherModal] = useState<Voucher | null>(null);
    const [editVoucherModal, setEditVoucherModal] = useState<Voucher | null>(null);
    const [confirmationModal, setConfirmationModal] = useState<{ voucher: Voucher; action: 'activate' | 'disable' } | null>(null);
    const [formData, setFormData] = useState<CreateVoucherForm>({
        promoCode: '', discountType: 'percentage', discountValue: '',
        startsOn: '', endsOn: '', maxUses: '',
    });
    const [deleteModal, setDeleteModal] = useState<Voucher | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [saveError, setSaveError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    // ─── Data Fetching ───────────────────────────────────────────

    async function fetchVouchers() {
        setIsLoading(true);
        const { data, error } = await supabase
            .from('vouchers')
            .select('voucher_id, voucher_code, discount_type, discount_value, valid_from, valid_until, max_uses, times_used, status')
            .order('valid_until', { ascending: false });
        if (error) {
            console.error('fetchVouchers error:', error.message);
        } else if (data) {
            const formatDiscount = (type: string, value: number) =>
                type === 'percentage' ? `${value}% Off` : `₱${Number(value).toLocaleString()} Off`;
            const formatDate = (d: string) =>
                d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
            const mapStatus = (s: string): 'Active' | 'Expired' | 'Disabled' =>
                s === 'active' ? 'Active' : s === 'expired' ? 'Expired' : 'Disabled';

            interface VoucherRow {
                voucher_id: string; voucher_code: string | null; discount_type: string;
                discount_value: number | string; valid_from: string | null; valid_until: string | null;
                max_uses: number | null; times_used: number | null; status: string | null;
            }
            setVouchers((data as unknown as VoucherRow[]).map(v => ({
                id: v.voucher_id,
                code: v.voucher_code ?? '',
                discount: formatDiscount(v.discount_type, Number(v.discount_value)),
                validFrom: formatDate(v.valid_from ?? ''),
                validUntil: formatDate(v.valid_until ?? ''),
                limit: v.max_uses ?? 0,
                used: v.times_used ?? 0,
                status: mapStatus(v.status ?? ''),
                redemptionHistory: [],
                rawValidFrom: v.valid_from ?? '',
                rawValidUntil: v.valid_until ?? '',
                rawDiscountType: v.discount_type as 'percentage' | 'fixed',
                rawDiscountValue: Number(v.discount_value),
            })));
        }
        setIsLoading(false);
    }

    useEffect(() => { fetchVouchers(); }, []);

    // ─── Pagination ──────────────────────────────────────────────

    const totalPages = Math.ceil(vouchers.length / ITEMS_PER_PAGE);
    const paginatedVouchers = vouchers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // ─── Stats ───────────────────────────────────────────────────

    const { totalPromotions, activePromotions, expiredPromotions, disabledPromotions } = useMemo(() =>
        vouchers.reduce((acc, v) => {
            acc.totalPromotions++;
            if (v.status === 'Active') acc.activePromotions++;
            else if (v.status === 'Expired') acc.expiredPromotions++;
            else if (v.status === 'Disabled') acc.disabledPromotions++;
            return acc;
        }, { totalPromotions: 0, activePromotions: 0, expiredPromotions: 0, disabledPromotions: 0 })
    , [vouchers]);

    // ─── Handlers ────────────────────────────────────────────────

    async function handleCreateVoucher() {
        setSaveError('');
        setIsSaving(true);
        try {
            const { error } = await supabase.from('vouchers').insert({
                voucher_code: formData.promoCode.trim().toUpperCase(),
                discount_type: formData.discountType,
                discount_value: Number(formData.discountValue),
                valid_from: formData.startsOn || null,
                valid_until: formData.endsOn || null,
                max_uses: Number(formData.maxUses) || 0,
                times_used: 0,
                status: 'active',
            });
            if (error) { console.error('Create voucher error:', error); setSaveError(error.message); return; }
            logActivity({ activity: `Created voucher ${formData.promoCode.trim().toUpperCase()}`, category: 'payment', severity: 'info', status: 'success' });
            setIsModalOpen(false);
            setFormData({ promoCode: '', discountType: 'percentage', discountValue: '', startsOn: '', endsOn: '', maxUses: '' });
            fetchVouchers();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Unexpected error';
            console.error('Create voucher exception:', err);
            setSaveError(msg);
        } finally {
            setIsSaving(false);
        }
    }

    async function handleEditVoucher(form: HTMLFormElement) {
        if (!editVoucherModal) return;
        const fd = new FormData(form);
        const { error } = await supabase.from('vouchers').update({
            voucher_code: (fd.get('editCode') as string).trim().toUpperCase(),
            discount_type: fd.get('editDiscountType') as string,
            discount_value: Number(fd.get('editDiscountValue')),
            valid_from: fd.get('editStartsOn') as string,
            valid_until: fd.get('editEndsOn') as string,
            max_uses: Number(fd.get('editMaxUses')),
            updated_at: new Date().toISOString(),
        }).eq('voucher_id', editVoucherModal.id);
        if (error) { console.error('Edit voucher error:', error.message); return; }
        logActivity({ activity: `Updated voucher ${editVoucherModal.code}`, category: 'payment', severity: 'info', status: 'success' });
        setEditVoucherModal(null);
        fetchVouchers();
    }

    async function handleViewVoucher(voucher: Voucher) {
        // Open the modal immediately so the user gets instant feedback
        setViewVoucherModal({ ...voucher, redemptionHistory: [] });

        try {
            // Then fetch redemption history in the background
            const { data: redemptions, error } = await supabase
                .from('reservations')
                .select('reservation_id, created_at, rental_price, voucher_discount_applied, user_id, users(first_name, last_name)')
                .eq('vouchers_id', voucher.id);

            if (error) {
                console.error('Fetch redemption history error:', error.message);
                return;
            }

            const history = (redemptions ?? []).map((r: Record<string, unknown>) => {
                const userObj = r.users as { first_name: string | null; last_name: string | null } | null;
                const customerName = userObj ? `${userObj.first_name ?? ''} ${userObj.last_name ?? ''}`.trim() : 'Unknown';
                return {
                    date: r.created_at ? new Date(String(r.created_at)).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '',
                    customer: customerName,
                    bookingId: String(r.reservation_id ?? '').slice(0, 8).toUpperCase(),
                    discount: r.voucher_discount_applied ? `₱${Number(r.voucher_discount_applied).toLocaleString()}` : voucher.discount,
                };
            });

            setViewVoucherModal({ ...voucher, redemptionHistory: history });
        } catch (err) {
            console.error('Fetch redemption history exception:', err);
        }
    }

    async function handleToggleVoucher() {
        if (!confirmationModal) return;
        const newStatus = confirmationModal.action === 'activate' ? 'active' : 'disabled';
        const { error } = await supabase.from('vouchers').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('voucher_id', confirmationModal.voucher.id);
        if (error) { console.error('Toggle voucher error:', error.message); return; }
        logActivity({ activity: `${confirmationModal.action === 'activate' ? 'Activated' : 'Disabled'} voucher ${confirmationModal.voucher.code}`, category: 'payment', severity: 'info', status: 'success' });
        setConfirmationModal(null);
        setViewVoucherModal(null);
        fetchVouchers();
    }

    async function handleDeleteVoucher() {
        if (!deleteModal) return;
        const { error } = await supabase.from('vouchers').delete().eq('voucher_id', deleteModal.id);
        if (error) { console.error('Delete voucher error:', error.message); return; }
        logActivity({ activity: `Deleted voucher ${deleteModal.code}`, category: 'payment', severity: 'warning', status: 'success' });
        setDeleteModal(null);
        setViewVoucherModal(null);
        fetchVouchers();
    }

    // ─── Render ──────────────────────────────────────────────────

    return (
        <RoleGuard requiredModule="vouchers">
        <div className="p-8 bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 min-h-screen">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in-up">
                {[
                    { title: 'Total Promotions', value: totalPromotions },
                    { title: 'Active Promotions', value: activePromotions },
                    { title: 'Expired Promotions', value: expiredPromotions },
                    { title: 'Disabled Promotions', value: disabledPromotions },
                ].map((card, index) => (
                    <div key={card.title}
                        className={`${CARD_GRADIENTS[card.title] ?? 'bg-white border-l-4 border-gray-300'} rounded-xl shadow-lg p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer`}
                        style={{ animationDelay: `${index * 100}ms` }}>
                        <div className="mb-3">
                            <h3 className="text-lg font-bold text-gray-700 tracking-wide">{card.title}</h3>
                        </div>
                        <p className="text-5xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Vouchers Table */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                <div className="p-6 bg-gradient-to-r from-slate-50 to-gray-50 flex justify-between items-center border-b border-gray-200">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-1">Voucher Management</h2>
                        <p className="text-sm text-gray-600">Manage and track all promotional vouchers</p>
                    </div>
                    <button onClick={() => { setSaveError(''); setIsSaving(false); setIsModalOpen(true); }}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105 group cursor-pointer">
                        <span className="text-l group-hover:rotate-90 transition-transform duration-300">+</span>
                        <span>Create Voucher</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    {isLoading ? (
                        <div className="p-12 text-center text-gray-500">Loading vouchers...</div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gradient-to-r from-gray-50 to-slate-50 border-b-2 border-gray-200">
                                    {['Code', 'Discount', 'Valid From', 'Valid Until', 'Limit', 'Used', 'Status', 'Actions'].map(h => (
                                        <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginatedVouchers.map((voucher, index) => (
                                    <tr key={voucher.id}
                                        className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 group"
                                        style={{ animationDelay: `${(index + 5) * 100}ms` }}>
                                        <td className="px-6 py-5">
                                            <span className="text-sm font-bold text-gray-900 font-mono bg-gray-100 px-3 py-1 rounded-lg group-hover:bg-white transition-colors duration-200">
                                                {voucher.code}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">{voucher.discount}</span>
                                        </td>
                                        <td className="px-6 py-5 text-sm text-gray-700">{voucher.validFrom}</td>
                                        <td className="px-6 py-5 text-sm text-gray-700">{voucher.validUntil}</td>
                                        <td className="px-6 py-5">
                                            <span className="text-sm font-semibold text-gray-800">{voucher.limit}</span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[60px]">
                                                    <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                                                        style={{ width: `${voucher.limit > 0 ? (voucher.used / voucher.limit) * 100 : 0}%` }} />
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
                                            <button onClick={() => handleViewVoucher(voucher)}
                                                className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white font-semibold px-5 py-2 rounded-lg transition-all duration-200 text-sm shadow-md hover:shadow-lg hover:scale-105 cursor-pointer">
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Footer / Pagination */}
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-slate-50 border-t border-gray-200 flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                        Showing <span className="font-semibold text-gray-800">{vouchers.length}</span> voucher{vouchers.length !== 1 ? 's' : ''}
                    </p>
                    {totalPages > 1 && (
                        <div className="flex items-center gap-2">
                            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                                className="px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                Previous
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <button key={page} onClick={() => setCurrentPage(page)}
                                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${currentPage === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-white'}`}>
                                    {page}
                                </button>
                            ))}
                            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                                className="px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Modals */}
            <CreateVoucherModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                formData={formData} setFormData={setFormData}
                onSubmit={handleCreateVoucher} isSaving={isSaving} saveError={saveError}
                existingCodes={vouchers.map(v => v.code)}
            />
            <ViewVoucherModal
                voucher={viewVoucherModal}
                onClose={() => setViewVoucherModal(null)}
                onEdit={(v) => setEditVoucherModal(v)}
                onToggle={(v, action) => setConfirmationModal({ voucher: v, action })}
                onDelete={(v) => setDeleteModal(v)}
            />
            <EditVoucherModal
                voucher={editVoucherModal}
                onClose={() => setEditVoucherModal(null)}
                onSubmit={handleEditVoucher}
            />

            {/* Confirmation Modal (activate/disable) */}
            {confirmationModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4 animate-fade-in"
                    onClick={() => setConfirmationModal(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-fade-in-up overflow-hidden"
                        onClick={(e) => e.stopPropagation()}>
                        <div className={`px-6 py-5 flex items-center gap-4 ${
                            confirmationModal.action === 'activate' ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gradient-to-r from-amber-500 to-orange-500'
                        }`}>
                            <div className="bg-white/20 p-3 rounded-full">
                                <span className="text-3xl">{confirmationModal.action === 'activate' ? '✅' : '⚠️'}</span>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">
                                    {confirmationModal.action === 'activate' ? 'Activate Voucher' : 'Disable Voucher'}
                                </h2>
                                <p className="text-white/90 text-sm">Please confirm your action</p>
                            </div>
                        </div>
                        <div className="px-6 py-6">
                            <p className="text-gray-700 text-base mb-4">
                                Are you sure you want to <span className="font-bold">{confirmationModal.action}</span> the promo code{' '}
                                <span className="font-mono font-bold bg-gray-100 px-2 py-1 rounded">{confirmationModal.voucher.code}</span>?
                            </p>
                            {confirmationModal.action === 'disable' && (
                                <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                                    <p className="text-sm text-amber-800"><span className="font-semibold">Note:</span> Disabling this voucher will prevent customers from using it until it&apos;s activated again.</p>
                                </div>
                            )}
                            {confirmationModal.action === 'activate' && (
                                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                                    <p className="text-sm text-green-800"><span className="font-semibold">Note:</span> Activating this voucher will make it available for customers to use.</p>
                                </div>
                            )}
                        </div>
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex gap-3">
                            <button onClick={() => setConfirmationModal(null)}
                                className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-white hover:border-gray-400 transition-all duration-200 cursor-pointer text-sm">
                                Cancel
                            </button>
                            <button onClick={handleToggleVoucher}
                                className={`flex-1 px-4 py-2 font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm ${
                                    confirmationModal.action === 'activate'
                                        ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                                        : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white'
                                }`}>
                                {confirmationModal.action === 'activate' ? 'Activate' : 'Disable'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4 animate-fade-in"
                    onClick={() => setDeleteModal(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-fade-in-up overflow-hidden"
                        onClick={(e) => e.stopPropagation()}>
                        <div className="px-6 py-5 flex items-center gap-4 bg-gradient-to-r from-red-500 to-red-600">
                            <div className="bg-white/20 p-3 rounded-full">
                                <span className="text-3xl">🗑️</span>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">Delete Voucher</h2>
                                <p className="text-white/90 text-sm">This action cannot be undone</p>
                            </div>
                        </div>
                        <div className="px-6 py-6">
                            <p className="text-gray-700 text-base mb-4">
                                Are you sure you want to permanently delete the promo code{' '}
                                <span className="font-mono font-bold bg-gray-100 px-2 py-1 rounded">{deleteModal.code}</span>?
                            </p>
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                                <p className="text-sm text-red-800"><span className="font-semibold">Warning:</span> This will permanently remove the voucher and cannot be reversed. Existing bookings that used this voucher will not be affected.</p>
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex gap-3">
                            <button onClick={() => setDeleteModal(null)}
                                className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-white hover:border-gray-400 transition-all duration-200 cursor-pointer text-sm">
                                Cancel
                            </button>
                            <button onClick={handleDeleteVoucher}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm">
                                Delete Permanently
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </RoleGuard>
    );
}
