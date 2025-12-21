import React from 'react';
import { Smartphone, X } from 'lucide-react';

interface MobileAppHeaderProps {
  onClose: () => void;
}

export default function MobileAppHeader({ onClose }: MobileAppHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Smartphone className="w-6 h-6" />
        <div>
          <h2 className="text-xl font-bold">Générateur d'Application Mobile</h2>
          <p className="text-sm text-purple-100">Créez une app iOS/Android connectée à Odoo</p>
        </div>
      </div>
      <button
        onClick={onClose}
        className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
