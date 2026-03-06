'use client';

interface FormFieldProps {
    label: string;
    children: React.ReactNode;
    error?: string;
    required?: boolean;
    hint?: string;
    className?: string;
}

export default function FormField({ label, children, error, required, hint, className = '' }: FormFieldProps) {
    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            <label className="text-sm font-medium text-gray-700">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>
            {children}
            {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}
