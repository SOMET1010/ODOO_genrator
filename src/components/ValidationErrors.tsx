import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { ValidationError } from '../utils/validation';

interface ValidationErrorsProps {
  errors: ValidationError[];
  onClose?: () => void;
}

export default function ValidationErrors({ errors, onClose }: ValidationErrorsProps) {
  if (errors.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 max-w-md z-50 animate-slide-in">
      <div className="bg-red-50 border-2 border-red-300 rounded-lg shadow-xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-red-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="text-red-600" size={20} />
            <h3 className="font-semibold text-red-900">
              Erreurs de validation ({errors.length})
            </h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-red-400 hover:text-red-600"
            >
              <X size={20} />
            </button>
          )}
        </div>
        <div className="px-4 py-3 max-h-96 overflow-y-auto">
          <ul className="space-y-2">
            {errors.map((error, index) => (
              <li key={index} className="text-sm text-red-800 flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>{error.message}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
