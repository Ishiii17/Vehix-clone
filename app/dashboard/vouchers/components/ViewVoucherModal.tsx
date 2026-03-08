import { Voucher, STATUS_COLORS } from '../types';

interface Props {
    voucher: Voucher | null;
    onClose: () => void;
    onEdit: (voucher: Voucher) => void;
    onToggle: (voucher: Voucher, action: 'activate' | 'disable') => void;
    onDelete: (voucher: Voucher) => void;
}

export default function ViewVoucherModal({ voucher, onClose, onEdit, onToggle, onDelete }: Props) {
    if (!voucher) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-fade-in-up overflow-hidden"
                onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex-shrink-0 bg-white px-6 py-5 flex items-center justify-between border-b-2 border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900">Promo Code Details</h2>
                    <button onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors duration-200 hover:bg-gray-100 rounded-full p-2 cursor-pointer" aria-label="Close modal">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                    <div className="space-y-4">
                        {[
                            { label: 'Promo Code', value: <span className="text-base font-bold text-gray-900 font-mono bg-gray-100 px-4 py-2 rounded-lg">{voucher.code}</span> },
                            { label: 'Discount', value: <span className="text-base font-bold text-gray-900">{voucher.discount}</span> },
                            { label: 'Valid', value: <span className="text-base font-medium text-gray-900 text-right">{voucher.validFrom.replace(',', '')} - {voucher.validUntil.replace(',', '')}</span> },
                            { label: 'Max Uses:', value: <span className="text-base font-bold text-gray-900">{voucher.limit}</span> },
                            { label: 'Used:', value: <span className="text-base font-bold text-gray-900">{voucher.used}</span> },
                        ].map(({ label, value }) => (
                            <div key={label} className="flex justify-between items-center pb-4 border-b border-gray-200">
                                <span className="text-base font-semibold text-gray-700">{label}</span>
                                {value}
                            </div>
                        ))}
                        <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                            <span className="text-base font-semibold text-gray-700">Status</span>
                            <span className={`inline-flex items-center px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wide ${STATUS_COLORS[voucher.status] ?? 'bg-gray-500 text-white'}`}>
                                {voucher.status}
                            </span>
                        </div>
                    </div>

                    {voucher.redemptionHistory && voucher.redemptionHistory.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-gray-900 pt-2">Redemption History</h3>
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
                                        {voucher.redemptionHistory.map((h, i) => (
                                            <tr key={i} className="hover:bg-gray-50 transition-colors duration-150">
                                                <td className="px-4 py-3 text-sm text-gray-900">{h.date}</td>
                                                <td className="px-4 py-3 text-sm text-gray-900">{h.customer}</td>
                                                <td className="px-4 py-3 text-sm text-gray-900 font-mono">{h.bookingId}</td>
                                                <td className="px-4 py-3 text-sm font-semibold text-gray-900">{h.discount}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex-shrink-0 bg-white px-6 py-4 border-t-2 border-gray-100 flex gap-3">
                    <button onClick={() => { onEdit(voucher); onClose(); }}
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm">
                        Edit
                    </button>
                    <button
                        onClick={() => onToggle(voucher, voucher.status === 'Disabled' ? 'activate' : 'disable')}
                        className={`px-4 py-2 font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm ${
                            voucher.status === 'Disabled'
                                ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                                : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white'
                        }`}>
                        {voucher.status === 'Disabled' ? 'Activate' : 'Disable'}
                    </button>
                    <button onClick={() => onDelete(voucher)}
                        className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 cursor-pointer text-sm">
                        Delete
                    </button>
                    <button onClick={onClose}
                        className="ml-auto px-4 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-white hover:border-gray-400 transition-all duration-200 cursor-pointer text-sm">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
