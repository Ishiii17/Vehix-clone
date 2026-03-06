'use client';

import { FaTimes, FaFileAlt } from 'react-icons/fa';
import { DocumentItem, STATUS_STYLES, formatDate } from '../types';

export default function DocumentViewModal({ document, onClose, onRemove, onReplace }: {
  document: DocumentItem;
  onClose: () => void;
  onRemove: () => void;
  onReplace: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full">
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">{document.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <FaTimes className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          {/* Document Preview */}
          <div className="flex items-center justify-center bg-gray-50 rounded-2xl p-8 border-2 border-dashed border-gray-200">
            {document.fileUrl ? (
              <img
                src={document.fileUrl}
                alt={document.name}
                className="max-h-64 rounded-lg object-contain"
              />
            ) : (
              <div className="text-center">
                <FaFileAlt className="w-16 h-16 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No preview available</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Status</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[document.status]}`}>
              {document.status}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Document ID</span>
            <span className="text-sm font-semibold text-gray-900">{document.type.toUpperCase()}</span>
          </div>

          {document.uploadedDate && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Uploaded</span>
              <span className="text-sm font-semibold text-gray-900">{formatDate(document.uploadedDate)}</span>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-semibold">
              Close
            </button>
            <button
              onClick={onRemove}
              className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-semibold"
            >
              Remove
            </button>
            <label className="flex-1">
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={onReplace}
              />
              <div className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-semibold text-center cursor-pointer">
                Replace
              </div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
