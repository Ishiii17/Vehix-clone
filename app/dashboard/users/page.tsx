'use client';

import { useState, useEffect, useMemo } from 'react';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';
import { logActivity } from '../../lib/logActivity';
import { FaSearch, FaEdit, FaPlus, FaSpinner, FaExclamationCircle, FaUserCircle, FaCheckCircle } from 'react-icons/fa';
import { User, UserRole, UserFormData, FilterTab } from './types';
import AddUserModal from './components/AddUserModal';
import EditUserModal from './components/EditUserModal';
import ViewUserModal from './components/ViewUserModal';
import ResetPasswordModal from './components/ResetPasswordModal';

// ─── Supabase Helpers ────────────────────────────────────────────

const ROLE_MAP: Record<string, string> = {
    'Client': 'customer',
    'Staff': 'staff',
    'Admin': 'admin',
};

const ROLE_DISPLAY_MAP: Record<string, UserRole> = {
    'customer': 'Client',
    'staff': 'Staff',
    'admin': 'Admin',
};

function toDisplayUser(row: Record<string, unknown>): User {
    const roleData = Array.isArray(row.user_roles) ? row.user_roles[0] : row.user_roles;
    return {
        id: row.user_id as string,
        name: `${(row.first_name as string) ?? ''} ${(row.last_name as string) ?? ''}`.trim(),
        email: row.email as string,
        contactNumber: (row.phone_number as string) ?? '',
        role: ROLE_DISPLAY_MAP[(roleData as Record<string, string>)?.role_name ?? 'customer'] ?? 'Client',
        createdOn: new Date(row.created_at as string).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
        status: 'active',
    };
}

const ITEMS_PER_PAGE = 10;

// ─── Sub-components (stable references — defined outside to avoid re-creation) ──

function TabButton({ label, tab, activeTab, setActiveTab }: { label: string; tab: FilterTab; activeTab: FilterTab; setActiveTab: (t: FilterTab) => void }) {
    return (
        <button onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 font-semibold transition-all duration-200 border-b-2 ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>
            {label}
        </button>
    );
}

const ROLE_BADGE_STYLES: Record<string, string> = {
    Client: 'bg-blue-100 text-blue-700 border-blue-200',
    Staff: 'bg-purple-100 text-purple-700 border-purple-200',
    Admin: 'bg-red-100 text-red-700 border-red-200',
};

function RoleBadge({ role }: { role: UserRole }) {
    return <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${ROLE_BADGE_STYLES[role]}`}>{role}</span>;
}

// ─── Main Component ──────────────────────────────────────────────

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [activeTab, setActiveTab] = useState<FilterTab>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<UserFormData>({ name: '', email: '', contactNumber: '', role: 'Client', password: '' });
    const [currentPage, setCurrentPage] = useState(1);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // ─── Data Fetching ───────────────────────────────────────────

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const { data, error: fetchError } = await supabase
                .from('users')
                .select(`user_id, email, first_name, last_name, phone_number, created_at, user_roles ( role_name )`)
                .order('created_at', { ascending: false });
            if (fetchError) throw fetchError;
            setUsers((data ?? []).map(toDisplayUser));
        } catch (err) {
            console.error('Error fetching users:', err);
            setError('Unable to load users. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    // ─── Filtering + Pagination ──────────────────────────────────

    const filteredUsers = useMemo(() => {
        let filtered = [...users];
        if (activeTab !== 'All') {
            const roleMap: Record<FilterTab, UserRole | null> = { 'All': null, 'Clients': 'Client', 'Staffs': 'Staff', 'Admin': 'Admin' };
            const targetRole = roleMap[activeTab];
            if (targetRole) filtered = filtered.filter(u => u.role === targetRole);
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter(u =>
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.contactNumber.includes(q)
            );
        }
        return filtered;
    }, [users, activeTab, searchQuery]);

    useEffect(() => { setCurrentPage(1); }, [activeTab, searchQuery]);

    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const paginatedUsers = filteredUsers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // ─── CRUD Operations ─────────────────────────────────────────

    const handleAddUser = async () => {
        setIsSubmitting(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const supabaseRole = ROLE_MAP[formData.role] ?? 'customer';
            const { data: roleRows } = await supabase.from('user_roles').select('role_id').eq('role_name', supabaseRole).limit(1);
            const roleId = roleRows?.[0]?.role_id ?? null;
            const nameParts = formData.name.trim().split(/\s+/);

            // Get current session token for backend auth
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.access_token) throw new Error('Not authenticated');

            // Call backend API to create auth user + public profile
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'}/api/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    firstName: nameParts[0] ?? '',
                    lastName: nameParts.slice(1).join(' ') ?? '',
                    phoneNumber: formData.contactNumber,
                    roleId,
                }),
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Failed to create user');

            setUsers(prev => [...prev, toDisplayUser(result.user)]);
            logActivity({ activity: `Created user ${formData.email}`, category: 'user', severity: 'info', status: 'success' });
            setShowAddModal(false);
            resetForm();
            setSuccessMessage(`User "${formData.email}" has been created successfully.`);
        } catch (err) {
            console.error('Error creating user:', err);
            setError(err instanceof Error ? err.message : 'Failed to create user. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditUser = async () => {
        if (!selectedUser) return;
        setIsSubmitting(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const supabaseRole = ROLE_MAP[formData.role] ?? 'customer';
            const { data: roleRows } = await supabase.from('user_roles').select('role_id').eq('role_name', supabaseRole).limit(1);
            const roleId = roleRows?.[0]?.role_id ?? null;
            const nameParts = formData.name.trim().split(/\s+/);
            const { data: updated, error: updateErr } = await supabase
                .from('users')
                .update({ email: formData.email, first_name: nameParts[0] ?? '', last_name: nameParts.slice(1).join(' ') ?? '', phone_number: formData.contactNumber, role_id: roleId })
                .eq('user_id', selectedUser.id)
                .select(`user_id, email, first_name, last_name, phone_number, created_at, user_roles ( role_name )`)
                .single();
            if (updateErr) throw updateErr;
            setUsers(prev => prev.map(u => u.id === selectedUser.id ? toDisplayUser(updated) : u));
            logActivity({ activity: `Updated user ${formData.email}`, category: 'user', severity: 'info', status: 'success' });
            setShowEditModal(false);
            setSelectedUser(null);
            resetForm();
            setSuccessMessage(`User "${formData.email}" has been updated successfully.`);
        } catch (err) {
            console.error('Error updating user:', err);
            setError('Failed to update user. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async (newPassword: string) => {
        if (!selectedUser) return;
        setIsSubmitting(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.access_token) throw new Error('Not authenticated');

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'}/api/users/${selectedUser.id}/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({ password: newPassword }),
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Failed to reset password');

            setShowResetPasswordModal(false);
            setSelectedUser(null);
            setSuccessMessage('Password has been reset successfully.');
        } catch (err) {
            console.error('Error resetting password:', err);
            setError(err instanceof Error ? err.message : 'Failed to reset password. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // ─── Helpers ─────────────────────────────────────────────────

    const resetForm = () => setFormData({ name: '', email: '', contactNumber: '', role: 'Client', password: '' });

    const openEditModal = (user: User) => {
        setSelectedUser(user);
        setFormData({ name: user.name, email: user.email, contactNumber: user.contactNumber, role: user.role });
        setShowEditModal(true);
    };

    const openViewModal = (user: User) => { setSelectedUser(user); setShowViewModal(true); };

    const openResetPasswordModal = (user: User) => { setSelectedUser(user); setShowResetPasswordModal(true); };

    // ─── Render ──────────────────────────────────────────────────

    return (
        <RoleGuard requiredModule="users">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Users</h1>
                        <p className="text-gray-600 mt-1">Manage system users and permissions</p>
                    </div>
                    <button onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer">
                        <FaPlus className="w-4 h-4" /> Add Staff
                    </button>
                </div>

                {/* Success Alert */}
                {successMessage && (
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-start gap-3">
                        <FaCheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                        <div className="flex-1">
                            <h3 className="font-bold text-green-900 mb-1">Success</h3>
                            <p className="text-sm text-green-700">{successMessage}</p>
                        </div>
                        <button onClick={() => setSuccessMessage(null)} className="text-green-600 hover:text-green-800 font-bold cursor-pointer">✕</button>
                    </div>
                )}

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                        <FaExclamationCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                        <div className="flex-1">
                            <h3 className="font-bold text-red-900 mb-1">Error</h3>
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                        <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800 font-bold">✕</button>
                    </div>
                )}

                {/* Main Content */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Tabs */}
                    <div className="border-b border-gray-200">
                        <div className="flex gap-1 px-6">
                            <TabButton label="All" tab="All" activeTab={activeTab} setActiveTab={setActiveTab} />
                            <TabButton label="Clients" tab="Clients" activeTab={activeTab} setActiveTab={setActiveTab} />
                            <TabButton label="Staffs" tab="Staffs" activeTab={activeTab} setActiveTab={setActiveTab} />
                            <TabButton label="Admin" tab="Admin" activeTab={activeTab} setActiveTab={setActiveTab} />
                        </div>
                    </div>

                    {/* Search */}
                    <div className="p-6 border-b border-gray-100">
                        <div className="relative">
                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input type="text" placeholder="Search Users" value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-2/4 pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200" />
                        </div>
                    </div>

                    {/* Table */}
                    {isLoading ? (
                        <div className="p-12 text-center">
                            <FaSpinner className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                            <p className="text-gray-600 font-medium">Loading users...</p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="p-12 text-center">
                            <FaUserCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-2">No Users Found</h3>
                            <p className="text-gray-600">{searchQuery ? 'Try adjusting your search criteria' : 'No users in this category'}</p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            {['Name', 'Email', 'Contact Number', 'Role', 'Created On', 'Actions'].map(h => (
                                                <th key={h} className="px-6 py-4 text-left text-sm font-bold text-gray-900">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {paginatedUsers.map((user) => (
                                            <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                                                <td className="px-6 py-4 text-sm text-gray-700">{user.email}</td>
                                                <td className="px-6 py-4 text-sm text-gray-700">{user.contactNumber}</td>
                                                <td className="px-6 py-4"><RoleBadge role={user.role} /></td>
                                                <td className="px-6 py-4 text-sm text-gray-700">{user.createdOn}</td>
                                                <td className="px-6 py-4">
                                                    <button onClick={() => openViewModal(user)}
                                                        className="p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors cursor-pointer" title="View User">
                                                        <FaEdit className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                                    <p className="text-sm text-gray-600">
                                        Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredUsers.length)} of {filteredUsers.length} users
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                                            className="px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                            Previous
                                        </button>
                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                            <button key={page} onClick={() => setCurrentPage(page)}
                                                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${currentPage === page ? 'bg-primary text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>
                                                {page}
                                            </button>
                                        ))}
                                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                                            className="px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Modals */}
                <AddUserModal
                    isOpen={showAddModal}
                    onClose={() => { setShowAddModal(false); resetForm(); }}
                    formData={formData} setFormData={setFormData}
                    onSubmit={handleAddUser} isSubmitting={isSubmitting}
                />
                <EditUserModal
                    isOpen={showEditModal} user={selectedUser}
                    onClose={() => { setShowEditModal(false); setSelectedUser(null); resetForm(); }}
                    formData={formData} setFormData={setFormData}
                    onSubmit={handleEditUser} isSubmitting={isSubmitting}
                />
                <ViewUserModal
                    isOpen={showViewModal} user={selectedUser}
                    onClose={() => { setShowViewModal(false); setSelectedUser(null); }}
                    onEdit={openEditModal} onResetPassword={openResetPasswordModal}
                />
                <ResetPasswordModal
                    isOpen={showResetPasswordModal} user={selectedUser}
                    onClose={() => { setShowResetPasswordModal(false); setSelectedUser(null); }}
                    onSubmit={handleResetPassword} isSubmitting={isSubmitting} error={error}
                />
            </div>
        </RoleGuard>
    );
}
