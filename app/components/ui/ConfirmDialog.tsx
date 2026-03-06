'use client';

import Modal from './Modal';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning' | 'info';
}

const CONFIRM_CLASSES: Record<NonNullable<ConfirmDialogProps['variant']>, string> = {
    danger:  'bg-red-600 hover:bg-red-700 text-white',
    warning: 'bg-orange-500 hover:bg-orange-600 text-white',
    info:    'bg-blue-600 hover:bg-blue-700 text-white',
};

export default function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'danger',
}: ConfirmDialogProps) {
    const footer = (
        <>
            <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
                {cancelLabel}
            </button>
            <button
                onClick={() => { onConfirm(); onClose(); }}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${CONFIRM_CLASSES[variant]}`}
            >
                {confirmLabel}
            </button>
        </>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm" footer={footer}>
            <p className="text-sm text-gray-600">{message}</p>
        </Modal>
    );
}
