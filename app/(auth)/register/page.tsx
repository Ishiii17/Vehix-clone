import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Sign Up - VEHIX',
    description: 'Create your VEHIX account',
};

export default function RegisterPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
                    <p className="text-gray-600 mt-2">Join VEHIX today</p>
                </div>

                <div className="space-y-4">
                    <p className="text-center text-gray-500 py-8">
                        Registration form will be implemented here
                    </p>
                </div>
            </div>
        </div>
    );
}
