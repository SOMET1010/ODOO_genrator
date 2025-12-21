import React from 'react';
import {
  X,
  Play,
  Download,
  Copy,
  Edit,
  Star,
  StarOff,
  Package,
  Loader
} from 'lucide-react';

interface ModuleViewerHeaderProps {
  moduleName: string;
  version: string;
  odooVersion: string;
  category: string;
  isFavorite: boolean;
  isDownloading: boolean;
  isDuplicating: boolean;
  onToggleFavorite: () => void;
  onTest: () => void;
  onDuplicate: () => void;
  onEdit?: () => void;
  onDownload: () => void;
  onClose: () => void;
}

export default function ModuleViewerHeader({
  moduleName,
  version,
  odooVersion,
  category,
  isFavorite,
  isDownloading,
  isDuplicating,
  onToggleFavorite,
  onTest,
  onDuplicate,
  onEdit,
  onDownload,
  onClose
}: ModuleViewerHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-4">
        <Package size={32} />
        <div>
          <h1 className="text-2xl font-bold">{moduleName}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-purple-100 text-sm">v{version}</span>
            <span className="text-purple-100 text-sm">•</span>
            <span className="text-purple-100 text-sm">Odoo {odooVersion}</span>
            <span className="text-purple-100 text-sm">•</span>
            <span className="text-purple-100 text-sm">{category}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onToggleFavorite}
          className="p-2 hover:bg-purple-800 rounded-lg transition-colors"
          title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        >
          {isFavorite ? <Star size={20} fill="currentColor" /> : <StarOff size={20} />}
        </button>

        <button
          onClick={onTest}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-2 transition-colors"
          title="Tester le module"
        >
          <Play size={18} />
          Tester
        </button>

        <button
          onClick={onDuplicate}
          disabled={isDuplicating}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
          title="Dupliquer le module"
        >
          {isDuplicating ? <Loader size={18} className="animate-spin" /> : <Copy size={18} />}
          Dupliquer
        </button>

        {onEdit && (
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg flex items-center gap-2 transition-colors"
            title="Éditer le module"
          >
            <Edit size={18} />
            Éditer
          </button>
        )}

        <button
          onClick={onDownload}
          disabled={isDownloading}
          className="px-4 py-2 bg-white text-purple-600 hover:bg-purple-50 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
          title="Télécharger le module"
        >
          {isDownloading ? <Loader size={18} className="animate-spin" /> : <Download size={18} />}
          ZIP
        </button>

        <button
          onClick={onClose}
          className="p-2 hover:bg-purple-800 rounded-lg transition-colors"
          title="Fermer"
        >
          <X size={24} />
        </button>
      </div>
    </div>
  );
}
