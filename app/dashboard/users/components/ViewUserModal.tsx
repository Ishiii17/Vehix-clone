import { FaTimes, FaUserCircle, FaEdit, FaKey, FaCheckCircle } from 'react-icons/fa';
import { User } from '../types';

const RoleBadge = ({ role }: { role: string }) => {
    const styles: Record<string, string> = {
        Client: 'bg-blue-100 text-blue-700 border-blue-200',
        Staff: 'bg-purple-100 text-purple-700 border-purple-200',
        Admin: 'bg-red-100 text-red-700 border-red-200',
    };
    return (
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${styles[role] ?? 'bg-gray-100 text-gray-700 border-gray-200'}`}>
            {role}
        </span>
    );
};

interface Props {
    isOpen: boolean;
    user: User | null;
    onClose: () => void;
    onEdit: (user: User) => void;
    onResetPassword: (user: User) => void;
}

export default function ViewUserModal({ isOpen, user, onClose, onEdit, onResetPassword }: Props) {
    if (!isOpen || !user) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-6 relative shrink-0">
                    <button onClick={onClose}
                        className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors cursor-pointer">
                        <FaTimes className="w-5 h-5 text-white" />
                    </button>
                    <div className="flex flex-col items-center">
                        <div className="w-18 h-18 bg-white rounded-full flex items-center justify-center shadow-lg mb-4">
                            <FaUserCircle className="w-18 h-18 text-gray-400" />
                        </div>
                        <h2 className="text-xl font-semibold text-white mb-1">{user.name}</h2>
                        <RoleBadge role={user.role} />
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-3 overflow-y-auto">
                    <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3 border border-gray-100">
                        <div className="p-2 bg-blue-100 rounded-lg shrink-0">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email Address</label>
                            <p className="text-gray-900 font-medium break-all">{user.email}</p>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3 border border-gray-100">
                        <div className="p-2 bg-green-100 rounded-lg shrink-0">
                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Number</label>
                            <p className="text-gray-900 font-medium">{user.contactNumber}</p>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3 border border-gray-100">
                        <div className="p-2 bg-purple-100 rounded-lg shrink-0">
                            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Account Created</label>
                            <p className="text-gray-900 font-medium">{user.createdOn}</p>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3 border border-gray-100">
                        <div className="p-2 bg-green-100 rounded-lg shrink-0">
                            <FaCheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Account Status</label>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                <p className="text-gray-900 font-medium capitalize">{user.status || 'Active'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3 border border-gray-100">
                        <div className="p-2 bg-gray-200 rounded-lg shrink-0">
                            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                            </svg>
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">User ID</label>
                            <p className="text-gray-900 font-mono text-sm">{user.id}</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4">
                        <button onClick={() => { onClose(); onEdit(user); }}
                            className="cursor-pointer flex-1 px-4 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg">
                            <FaEdit className="w-4 h-4" /> Edit User
                        </button>
                        <button onClick={() => { onClose(); onResetPassword(user); }}
                            className="cursor-pointer flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg">
                            <FaKey className="w-4 h-4" /> Reset Password
                        </button>
                    </div>

                    <button onClick={onClose}
                        className="cursor-pointer w-full px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors shadow-lg">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
