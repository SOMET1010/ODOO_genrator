import React from 'react';
import { Upload, Plus } from 'lucide-react';

interface CDCListHeaderProps {
  onUpload: () => void;
  onNewCDC: () => void;
  onClose: () => void;
}

export default function CDCListHeader({ onUpload, onNewCDC, onClose }: CDCListHeaderProps) {
  return (
    <div className="p-6 border-b border-gray-200">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Mes Cahiers des Charges</h2>
          <p className="text-gray-600 mt-1">Gérez vos documents de spécifications Odoo</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onUpload}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Importer un CDC
          </button>
          <button
            onClick={onNewCDC}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nouveau CDC
          </button>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
