'use client';

import { useState, useEffect } from 'react';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { FaSearch, FaFilter, FaEye, FaEdit, FaPlus, FaTimes, FaSpinner, FaExclamationCircle, FaUserCircle } from 'react-icons/fa';

// ─── TypeScript Interfaces ───────────────────────────────────────

type UserRole = 'Client' | 'Staff' | 'Admin';
type FilterTab = 'All' | 'Clients' | 'Staffs' | 'Admin';

interface User {
    id: string;
    name: string;
    email: string;
    contactNumber: string;
    role: UserRole;
    createdOn: string;
    status?: 'active' | 'inactive';
}

interface UserFormData {
    name: string;
    email: string;
    contactNumber: string;
    role: UserRole;
    password?: string;
}

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

// ─── API Configuration ───────────────────────────────────────────

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const API_ENDPOINTS = {
    GET_USERS: `${API_BASE_URL}/users`,
    CREATE_USER: `${API_BASE_URL}/users`,
    UPDATE_USER: (id: string) => `${API_BASE_URL}/users/${id}`,
    DELETE_USER: (id: string) => `${API_BASE_URL}/users/${id}`,
} as const;

// ─── Sample Data (Fallback for Development) ──────────────────────

const SAMPLE_USERS: User[] = [
    {
        id: '1',
        name: 'Juan Dela Cruz',
        email: 'KennethJohn@gmail.com',
        contactNumber: '09641379852',
        role: 'Client',
        createdOn: '08/05/2025',
        status: 'active',
    },
    {
        id: '2',
        name: 'Kenneth Cantillas',
        email: 'JohnStaffacc@gmail.com',
        contactNumber: '09789153216',
        role: 'Staff',
        createdOn: '07/15/2025',
        status: 'active',
    },
    {
        id: '3',
        name: 'Maria Santos',
        email: 'maria.santos@gmail.com',
        contactNumber: '09123456789',
        role: 'Admin',
        createdOn: '06/01/2025',
        status: 'active',
    },
    {
        id: '4',
        name: 'Pedro Reyes',
        email: 'pedro.reyes@gmail.com',
        contactNumber: '09987654321',
        role: 'Client',
        createdOn: '07/20/2025',
        status: 'active',
    },
];

// ─── Main Component ──────────────────────────────────────────────

export default function UsersPage() {
    // State Management
    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [activeTab, setActiveTab] = useState<FilterTab>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Modal States
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Form State
    const [formData, setFormData] = useState<UserFormData>({
        name: '',
        email: '',
        contactNumber: '',
        role: 'Client',
        password: '',
    });

    // ─── Data Fetching ───────────────────────────────────────────

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        filterUsers();
    }, [users, activeTab, searchQuery]);

    const fetchUsers = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(API_ENDPOINTS.GET_USERS, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // Add authentication headers if needed
                    // 'Authorization': `Bearer ${token}`,
                },
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result: ApiResponse<User[]> = await response.json();

            if (result.success && result.data) {
                setUsers(result.data);
            } else {
                throw new Error(result.error || 'Failed to fetch users');
            }
        } catch (err) {
            console.error('Error fetching users:', err);
            setError('Unable to load users. Please try again later.');
            
            // Fallback to sample data for development
            if (process.env.NODE_ENV === 'development') {
                setUsers(SAMPLE_USERS);
            }
        } finally {
            setIsLoading(false);
        }
    };

    // ─── Filtering Logic ─────────────────────────────────────────

    const filterUsers = () => {
        let filtered = [...users];

        // Filter by role tab
        if (activeTab !== 'All') {
            const roleMap: Record<FilterTab, UserRole | null> = {
                'All': null,
                'Clients': 'Client',
                'Staffs': 'Staff',
                'Admin': 'Admin',
            };
            const targetRole = roleMap[activeTab];
            if (targetRole) {
                filtered = filtered.filter(user => user.role === targetRole);
            }
        }

        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(user =>
                user.name.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.contactNumber.includes(query)
            );
        }

        setFilteredUsers(filtered);
    };

    // ─── CRUD Operations ─────────────────────────────────────────

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch(API_ENDPOINTS.CREATE_USER, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer ${token}`,
                },
                credentials: 'include',
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result: ApiResponse<User> = await response.json();

            if (result.success && result.data) {
                setUsers(prev => [...prev, result.data!]);
                setShowAddModal(false);
                resetForm();
            } else {
                throw new Error(result.error || 'Failed to create user');
            }
        } catch (err) {
            console.error('Error creating user:', err);
            setError('Failed to create user. Please try again.');
            
            // Development fallback
            if (process.env.NODE_ENV === 'development') {
                const newUser: User = {
                    id: Date.now().toString(),
                    ...formData,
                    createdOn: new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
                    status: 'active',
                };
                setUsers(prev => [...prev, newUser]);
                setShowAddModal(false);
                resetForm();
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch(API_ENDPOINTS.UPDATE_USER(selectedUser.id), {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer ${token}`,
                },
                credentials: 'include',
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result: ApiResponse<User> = await response.json();

            if (result.success && result.data) {
                setUsers(prev => prev.map(u => u.id === selectedUser.id ? result.data! : u));
                setShowEditModal(false);
                setSelectedUser(null);
                resetForm();
            } else {
                throw new Error(result.error || 'Failed to update user');
            }
        } catch (err) {
            console.error('Error updating user:', err);
            setError('Failed to update user. Please try again.');
            
            // Development fallback
            if (process.env.NODE_ENV === 'development') {
                setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, ...formData } : u));
                setShowEditModal(false);
                setSelectedUser(null);
                resetForm();
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // ─── Helper Functions ────────────────────────────────────────

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            contactNumber: '',
            role: 'Client',
            password: '',
        });
    };

    const openEditModal = (user: User) => {
        setSelectedUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            contactNumber: user.contactNumber,
            role: user.role,
        });
        setShowEditModal(true);
    };

    const openViewModal = (user: User) => {
        setSelectedUser(user);
        setShowViewModal(true);
    };

    // ─── Render Components ───────────────────────────────────────

    const TabButton = ({ label, tab }: { label: string; tab: FilterTab }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 font-semibold transition-all duration-200 border-b-2 ${
                activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
        >
            {label}
        </button>
    );

    const RoleBadge = ({ role }: { role: UserRole }) => {
        const styles = {
            Client: 'bg-blue-100 text-blue-700 border-blue-200',
            Staff: 'bg-purple-100 text-purple-700 border-purple-200',
            Admin: 'bg-red-100 text-red-700 border-red-200',
        };

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${styles[role]}`}>
                {role}
            </span>
        );
    };

    return (
        <RoleGuard requiredModule="users">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Users</h1>
                        <p className="text-gray-600 mt-1">Manage system users and permissions</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                        <FaPlus className="w-4 h-4" />
                        Add Staff
                    </button>
                </div>

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                        <FaExclamationCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                        <div className="flex-1">
                            <h3 className="font-bold text-red-900 mb-1">Error</h3>
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                        <button
                            onClick={() => setError(null)}
                            className="text-red-600 hover:text-red-800 font-bold"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Main Content */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Tabs */}
                    <div className="border-b border-gray-200">
                        <div className="flex gap-1 px-6">
                            <TabButton label="All" tab="All" />
                            <TabButton label="Clients" tab="Clients" />
                            <TabButton label="Staffs" tab="Staffs" />
                            <TabButton label="Admin" tab="Admin" />
                        </div>
                    </div>

                    {/* Search and Filter Bar */}
                    <div className="p-6 border-b border-gray-100 flex gap-4">
                        <div className="flex-1 relative">
                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search Users"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                            />
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                            <FaFilter className="w-4 h-4 text-gray-600" />
                            <span className="font-medium text-gray-700">Filter</span>
                        </button>
                    </div>

                    {/* Users Table */}
                    {isLoading ? (
                        <div className="p-12 text-center">
                            <FaSpinner className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                            <p className="text-gray-600 font-medium">Loading users...</p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="p-12 text-center">
                            <FaUserCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-2">No Users Found</h3>
                            <p className="text-gray-600">
                                {searchQuery ? 'Try adjusting your search criteria' : 'No users in this category'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Name</th>
                                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Email</th>
                                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Contact Number</th>
                                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Role</th>
                                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Created On</th>
                                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{user.email}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{user.contactNumber}</td>
                                            <td className="px-6 py-4">
                                                <RoleBadge role={user.role} />
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{user.createdOn}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => openViewModal(user)}
                                                        className="p-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                                                        title="View User"
                                                    >
                                                        <FaEye className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        className="p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors"
                                                        title="Edit User"
                                                    >
                                                        <FaEdit className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Add User Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-3xl">
                                <h2 className="text-xl font-bold text-gray-900">Add New User</h2>
                                <button
                                    onClick={() => {
                                        setShowAddModal(false);
                                        resetForm();
                                    }}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <FaTimes className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                            <form onSubmit={handleAddUser} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        placeholder="Enter full name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        placeholder="email@example.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Contact Number <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={formData.contactNumber}
                                        onChange={(e) => setFormData(prev => ({ ...prev, contactNumber: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        placeholder="09XXXXXXXXX"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Role <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={formData.role}
                                        onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as UserRole }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    >
                                        <option value="Client">Client</option>
                                        <option value="Staff">Staff</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Password <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={formData.password}
                                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        placeholder="Enter password"
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowAddModal(false);
                                            resetForm();
                                        }}
                                        className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <FaSpinner className="w-4 h-4 animate-spin" />
                                                <span>Adding...</span>
                                            </>
                                        ) : (
                                            'Add User'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Edit User Modal */}
                {showEditModal && selectedUser && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-3xl">
                                <h2 className="text-xl font-bold text-gray-900">Edit User</h2>
                                <button
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setSelectedUser(null);
                                        resetForm();
                                    }}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <FaTimes className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                            <form onSubmit={handleEditUser} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Contact Number <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={formData.contactNumber}
                                        onChange={(e) => setFormData(prev => ({ ...prev, contactNumber: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Role <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={formData.role}
                                        onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as UserRole }))}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    >
                                        <option value="Client">Client</option>
                                        <option value="Staff">Staff</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowEditModal(false);
                                            setSelectedUser(null);
                                            resetForm();
                                        }}
                                        className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 px-4 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <FaSpinner className="w-4 h-4 animate-spin" />
                                                <span>Updating...</span>
                                            </>
                                        ) : (
                                            'Update User'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* View User Modal */}
                {showViewModal && selectedUser && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full">
                            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-3xl">
                                <h2 className="text-xl font-bold text-gray-900">User Details</h2>
                                <button
                                    onClick={() => {
                                        setShowViewModal(false);
                                        setSelectedUser(null);
                                    }}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <FaTimes className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-1">Name</label>
                                    <p className="text-gray-900 font-medium">{selectedUser.name}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-1">Email</label>
                                    <p className="text-gray-900">{selectedUser.email}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-1">Contact Number</label>
                                    <p className="text-gray-900">{selectedUser.contactNumber}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-1">Role</label>
                                    <RoleBadge role={selectedUser.role} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-1">Created On</label>
                                    <p className="text-gray-900">{selectedUser.createdOn}</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowViewModal(false);
                                        setSelectedUser(null);
                                    }}
                                    className="w-full px-4 py-2.5 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-xl transition-colors mt-4"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </RoleGuard>
    );
}
