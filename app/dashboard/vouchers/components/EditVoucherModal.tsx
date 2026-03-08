import { Voucher } from '../types';

interface Props {
    voucher: Voucher | null;
    onClose: () => void;
    onSubmit: (form: HTMLFormElement) => void;
}

export default function EditVoucherModal({ voucher, onClose, onSubmit }: Props) {
    if (!voucher) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-fade-in-up overflow-hidden"
                onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between rounded-t-2xl shadow-lg">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-lg"><span className="text-2xl">✏️</span></div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Edit Promo Code</h2>
                            <p className="text-blue-100 text-sm">Update the promotional voucher details</p>
                        </div>
                    </div>
                    <button onClick={onClose}
                        className="text-white/80 hover:text-white transition-colors duration-200 hover:bg-white/20 rounded-full p-2 cursor-pointer" aria-label="Close modal">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <form id="editVoucherForm"
                    onSubmit={(e) => { e.preventDefault(); onSubmit(e.currentTarget); }}
                    className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                    {/* Basic Info */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><span className="text-xl">📝</span> Basic Information</h3>
                        <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">Promo Code <span className="text-red-500">*</span></label>
                            <input type="text" name="editCode" defaultValue={voucher.code}
                                placeholder="e.g., SUMMER20, NEWYEAR2025"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400 font-mono font-semibold" required />
                            <p className="text-xs text-gray-600 mt-1">💡 Use uppercase letters and numbers only</p>
                        </div>
                    </div>

                    {/* Discount Details */}
                    <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 border border-emerald-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><span className="text-xl">💰</span> Discount Details</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-bold text-gray-900 mb-3">Discount Type <span className="text-red-500">*</span></label>
                            <div className="grid grid-cols-2 gap-3">
                                <label className="flex items-center gap-3 p-4 border-2 border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/50 rounded-lg cursor-pointer transition-all duration-200">
                                    <input type="radio" name="editDiscountType" value="percentage"
                                        defaultChecked={voucher.rawDiscountType === 'percentage'}
                                        className="w-5 h-5 text-blue-600 cursor-pointer" />
                                    <div>
                                        <div className="font-semibold text-gray-900">Percentage</div>
                                        <div className="text-xs text-gray-600">% Off</div>
                                    </div>
                                </label>
                                <label className="flex items-center gap-3 p-4 border-2 border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/50 rounded-lg cursor-pointer transition-all duration-200">
                                    <input type="radio" name="editDiscountType" value="fixed"
                                        defaultChecked={voucher.rawDiscountType === 'fixed'}
                                        className="w-5 h-5 text-blue-600 cursor-pointer" />
                                    <div>
                                        <div className="font-semibold text-gray-900">Fixed Amount</div>
                                        <div className="text-xs text-gray-600">₱ Off</div>
                                    </div>
                                </label>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">Discount Value <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">
                                    {voucher.rawDiscountType === 'percentage' ? '%' : '₱'}
                                </span>
                                <input type="number" name="editDiscountValue"
                                    defaultValue={voucher.rawDiscountValue}
                                    placeholder="20"
                                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
                                    min="0" required />
                            </div>
                        </div>
                    </div>

                    {/* Validity */}
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><span className="text-xl">📅</span> Validity & Usage Limits</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-bold text-gray-900 mb-3">Validity Period <span className="text-red-500">*</span></label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-2">Starts On</label>
                                    <input type="date" name="editStartsOn" defaultValue={voucher.rawValidFrom}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-2">Ends On</label>
                                    <input type="date" name="editEndsOn" defaultValue={voucher.rawValidUntil}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer" required />
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">🔢 Maximum Uses <span className="text-red-500">*</span></label>
                            <input type="number" name="editMaxUses" defaultValue={voucher.limit}
                                placeholder="10" min="1"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400" required />
                            <p className="text-xs text-gray-600 mt-1">💡 Total number of times this promo can be used</p>
                        </div>
                    </div>
                </form>

                {/* Footer */}
                <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 border-t-2 border-gray-200 flex gap-3 rounded-b-2xl shadow-lg">
                    <button onClick={onClose}
                        className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-white hover:border-gray-400 transition-all duration-200 hover:shadow-md cursor-pointer text-sm">
                        Cancel
                    </button>
                    <button type="submit" form="editVoucherForm"
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-[1.02] cursor-pointer text-sm">
                        Update
                    </button>
                </div>
            </div>
        </div>
    );
}
