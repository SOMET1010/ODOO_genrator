import React from 'react';
import { Package, Star, Calendar, Database, FileCode, Eye, Trash2 } from 'lucide-react';
import { ImportedModule } from '../../utils/moduleLibrary';

interface ModuleCardProps {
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

export default function ModuleCard({ module, onView, onDelete }: ModuleCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden group">
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 relative">
        {module.is_favorite && (
          <Star
            size={20}
            className="absolute top-3 right-3 text-yellow-300"
            fill="currentColor"
          />
        )}
        <Package size={32} className="text-white mb-2" />
        <h3 className="text-white font-bold text-lg truncate">
          {module.name}
        </h3>
        <p className="text-blue-100 text-sm truncate">
          {module.technical_name}
        </p>
      </div>

      <div className="p-4">
        <p className="text-gray-600 text-sm mb-3 line-clamp-2 h-10">
          {module.summary || 'Aucune description'}
        </p>

        <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
          <span className="px-2 py-1 bg-gray-100 rounded">
            v{module.version}
          </span>
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
            Odoo {module.odoo_version}
          </span>
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
            {module.category}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Database size={14} />
              {module.model_count}
            </span>
            <span className="flex items-center gap-1">
              <FileCode size={14} />
              {module.file_count}
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Calendar size={14} />
            {formatDate(module.created_at)}
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onView}
            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors text-sm font-medium"
          >
            <Eye size={16} />
            Visualiser
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
