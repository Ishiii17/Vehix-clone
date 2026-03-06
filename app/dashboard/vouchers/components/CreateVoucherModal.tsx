import { CreateVoucherForm } from '../types';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    formData: CreateVoucherForm;
    setFormData: React.Dispatch<React.SetStateAction<CreateVoucherForm>>;
    onSubmit: () => void;
    isSaving: boolean;
    saveError: string;
}

export default function CreateVoucherModal({ isOpen, onClose, formData, setFormData, onSubmit, isSaving, saveError }: Props) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-fade-in-up overflow-hidden"
                onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between rounded-t-2xl shadow-lg">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-lg"><span className="text-2xl">🎫</span></div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Create New Promo Code</h2>
                            <p className="text-blue-100 text-sm">Fill in the details below to create a promotional voucher</p>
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
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                    {/* Basic Info */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><span className="text-xl">📝</span> Basic Information</h3>
                        <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">Promo Code <span className="text-red-500">*</span></label>
                            <input type="text" value={formData.promoCode}
                                onChange={(e) => setFormData({ ...formData, promoCode: e.target.value.toUpperCase() })}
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
                                {(['percentage', 'fixed'] as const).map((type) => (
                                    <label key={type} className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                                        formData.discountType === type ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/50'
                                    }`}>
                                        <input type="radio" name="discountType" checked={formData.discountType === type}
                                            onChange={() => setFormData({ ...formData, discountType: type, discountValue: '' })}
                                            className="w-5 h-5 text-blue-600 cursor-pointer" />
                                        <div>
                                            <div className="font-semibold text-gray-900">{type === 'percentage' ? 'Percentage' : 'Fixed Amount'}</div>
                                            <div className="text-xs text-gray-600">{type === 'percentage' ? '% Off' : '₱ Off'}</div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">Discount Value <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">
                                    {formData.discountType === 'percentage' ? '%' : '₱'}
                                </span>
                                <input type="number" value={formData.discountValue}
                                    onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                                    placeholder={formData.discountType === 'percentage' ? '20' : '1000'}
                                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
                                    min="0" max={formData.discountType === 'percentage' ? '100' : undefined} required />
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                                {formData.discountType === 'percentage' ? '💡 Enter a value between 0-100' : '💡 Enter the fixed discount amount in pesos'}
                            </p>
                        </div>
                    </div>

                    {/* Requirements */}
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><span className="text-xl">⚙️</span> Requirements & Restrictions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-2">⏱️ Minimum Rental Duration</label>
                                <select value={formData.minRentalDuration}
                                    onChange={(e) => setFormData({ ...formData, minRentalDuration: e.target.value })}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 bg-white cursor-pointer">
                                    {['1 day','2 days','3 days','5 days','1 week','2 weeks'].map(v => <option key={v} value={v}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-2">🚗 Specific Car Type</label>
                                <select value={formData.carType}
                                    onChange={(e) => setFormData({ ...formData, carType: e.target.value })}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 bg-white cursor-pointer">
                                    {['All Types','Sedan','SUV','Van','Pickup','Hatchback'].map(v => <option key={v} value={v}>{v}</option>)}
                                </select>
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
                                    <input type="date" value={formData.startsOn}
                                        onChange={(e) => setFormData({ ...formData, startsOn: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-2">Ends On</label>
                                    <input type="date" value={formData.endsOn} min={formData.startsOn}
                                        onChange={(e) => setFormData({ ...formData, endsOn: e.target.value })}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 cursor-pointer" required />
                                </div>
                            </div>
                            <p className="text-xs text-gray-600 mt-2">💡 End date must be after start date</p>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">🔢 Maximum Uses <span className="text-red-500">*</span></label>
                            <input type="number" value={formData.maxUses}
                                onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                                placeholder="10" min="1"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400" required />
                            <p className="text-xs text-gray-600 mt-1">💡 Total number of times this promo can be used</p>
                        </div>
                    </div>
                </div>

                {saveError && (
                    <div className="mx-6 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{saveError}</div>
                )}

                {/* Footer */}
                <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-t-2 border-gray-200 flex gap-3 rounded-b-2xl shadow-lg">
                    <button onClick={onClose}
                        className="flex-1 px-6 py-3.5 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-white hover:border-gray-400 transition-all duration-200 hover:shadow-md cursor-pointer">
                        Cancel
                    </button>
                    <button onClick={onSubmit} disabled={isSaving}
                        className="flex-1 px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-[1.02] cursor-pointer disabled:opacity-50">
                        {isSaving ? 'Creating...' : '✓ Create Promo Code'}
                    </button>
                </div>
            </div>
        </div>
    );
}
