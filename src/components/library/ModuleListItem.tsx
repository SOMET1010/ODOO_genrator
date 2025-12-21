import React from 'react';
import { Package, Star, Calendar, Database, Eye, Trash2 } from 'lucide-react';
import { ImportedModule } from '../../utils/moduleLibrary';

interface ModuleListItemProps {
  module: ImportedModule;
  onView: () => void;
  onDelete: () => void;
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export default function ModuleListItem({ module, onView, onDelete }: ModuleListItemProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow flex items-center gap-4">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
          <Package size={24} className="text-white" />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-bold text-gray-900 truncate">{module.name}</h3>
          {module.is_favorite && (
            <Star size={16} className="text-yellow-500" fill="currentColor" />
          )}
        </div>
        <p className="text-sm text-gray-600 truncate">{module.summary}</p>
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
          <span className="px-2 py-0.5 bg-gray-100 rounded">v{module.version}</span>
          <span>Odoo {module.odoo_version}</span>
          <span>{module.category}</span>
          <span className="flex items-center gap-1">
            <Database size={12} />
            {module.model_count} modèles
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            {formatDate(module.created_at)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onView}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors text-sm font-medium"
        >
          <Eye size={16} />
          Visualiser
        </button>
        <button
          onClick={onDelete}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
