import React from 'react';
import { X, Package, Plus } from 'lucide-react';

interface LibraryHeaderProps {
  moduleCount: number;
  onClose: () => void;
  onImportNew?: () => void;
}

export default function LibraryHeader({ moduleCount, onClose, onImportNew }: LibraryHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-4">
        <Package size={32} />
        <div>
          <h1 className="text-2xl font-bold">Ma Bibliothèque de Modules</h1>
          <p className="text-blue-100 text-sm mt-1">
            {moduleCount} module{moduleCount > 1 ? 's' : ''} disponible{moduleCount > 1 ? 's' : ''}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {onImportNew && (
          <button
            onClick={onImportNew}
            className="px-4 py-2 bg-white text-blue-600 hover:bg-blue-50 rounded-lg flex items-center gap-2 transition-colors font-medium"
          >
            <Plus size={18} />
            Importer un module
          </button>
        )}
        <button
          onClick={onClose}
          className="p-2 hover:bg-blue-800 rounded-lg transition-colors"
        >
          <X size={24} />
        </button>
      </div>
    </div>
  );
}
