'use client';

interface StatusBadgeProps {
    status: string;
    className?: string;
}

const STATUS_CLASSES: Record<string, string> = {
    active:       'bg-green-100 text-green-700 border border-green-200',
    available:    'bg-green-100 text-green-700 border border-green-200',
    approved:     'bg-green-100 text-green-700 border border-green-200',
    completed:    'bg-green-100 text-green-700 border border-green-200',
    passed:       'bg-green-100 text-green-700 border border-green-200',
    verified:     'bg-green-100 text-green-700 border border-green-200',
    pending:      'bg-yellow-100 text-yellow-700 border border-yellow-200',
    upcoming:     'bg-blue-100 text-blue-700 border border-blue-200',
    cancelled:    'bg-red-100 text-red-700 border border-red-200',
    rejected:     'bg-red-100 text-red-700 border border-red-200',
    failed:       'bg-red-100 text-red-700 border border-red-200',
    expired:      'bg-red-100 text-red-700 border border-red-200',
    unavailable:  'bg-red-100 text-red-700 border border-red-200',
    maintenance:  'bg-orange-100 text-orange-700 border border-orange-200',
    disabled:     'bg-orange-100 text-orange-700 border border-orange-200',
    not_uploaded: 'bg-gray-100 text-gray-500 border border-gray-200',
};

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
    const key = (status ?? '').toLowerCase().trim();
    const colorClasses = STATUS_CLASSES[key] ?? 'bg-gray-100 text-gray-600 border border-gray-200';
    const label = (status ?? '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colorClasses} ${className}`}>
            {label}
        </span>
    );
}
