'use client';

import { useState } from 'react';
import { FaTimes, FaSpinner, FaEye, FaEyeSlash, FaCheckCircle } from 'react-icons/fa';
import { User } from '../types';

interface Props {
    isOpen: boolean;
    user: User | null;
    onClose: () => void;
    onSubmit: (newPassword: string) => void;
    isSubmitting: boolean;
    error: string | null;
}

function validatePassword(password: string) {
    return (
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[!@#$%^&*(),.?":{}|<>]/.test(password)
    );
}

function getPasswordValidation(password: string) {
    return {
        hasMinLength: password.length >= 8,
        hasUppercase: /[A-Z]/.test(password),
        hasLowercase: /[a-z]/.test(password),
        hasNumber: /[0-9]/.test(password),
        hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
}

export default function ResetPasswordModal({ isOpen, user, onClose, onSubmit, isSubmitting, error }: Props) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    if (!isOpen || !user) return null;

    const handleClose = () => {
        setNewPassword('');
        setConfirmPassword('');
        setShowPassword(false);
        setShowConfirmPassword(false);
        onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) return;
        if (!validatePassword(newPassword)) return;
        onSubmit(newPassword);
    };

    const validation = getPasswordValidation(newPassword);
    const isValid = newPassword === confirmPassword && validatePassword(newPassword);

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full">
                <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-3xl">
                    <h2 className="text-xl font-bold text-gray-900">Reset Password</h2>
                    <button onClick={handleClose} className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <FaTimes className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-sm text-blue-800"><strong>User:</strong> {user.name}</p>
                        <p className="text-sm text-blue-800"><strong>Email:</strong> {user.email}</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">{error}</div>
                    )}

                    {newPassword && confirmPassword && newPassword !== confirmPassword && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">Passwords do not match</div>
                    )}

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">New Password <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'} required value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                placeholder="Enter new password" minLength={8}
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                className="cursor-pointer absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                                {showPassword ? <FaEyeSlash className="w-5 h-5" /> : <FaEye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Confirm Password <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'} required value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                placeholder="Confirm new password" minLength={8}
                            />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="cursor-pointer absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                                {showConfirmPassword ? <FaEyeSlash className="w-5 h-5" /> : <FaEye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Requirements */}
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                        <div className="flex items-start gap-2">
                            <FaCheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                            <div>
                                <h4 className="font-bold text-gray-900 mb-2">Password must contain:</h4>
                                <ul className="space-y-1 text-sm">
                                    {[
                                        [validation.hasMinLength, 'At least 8 characters'],
                                        [validation.hasUppercase, 'One uppercase letter (A-Z)'],
                                        [validation.hasLowercase, 'One lowercase letter (a-z)'],
                                        [validation.hasNumber, 'One number (0-9)'],
                                        [validation.hasSpecialChar, 'One special character (!@#$% etc.)'],
                                    ].map(([met, label]) => (
                                        <li key={label as string} className={`flex items-center gap-2 ${met ? 'text-green-600' : 'text-gray-600'}`}>
                                            <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                            {label as string}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={handleClose}
                            className="cursor-pointer flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-lg">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting || !isValid}
                            className="cursor-pointer flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg">
                            {isSubmitting ? (<><FaSpinner className="w-4 h-4 animate-spin inline mr-2" /><span>Resetting...</span></>) : 'Reset Password'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
