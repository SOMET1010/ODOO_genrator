import React from 'react';
import { FileText, Edit2, Download, Trash2, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface CDCDocument {
  id: string;
  project_name: string;
  client_name: string;
  owner_direction: string;
  version: string;
  status: 'draft' | 'review' | 'validated';
  data: any;
  created_at: string;
  updated_at: string;
}

interface CDCCardProps {
  document: CDCDocument;
  onEdit: () => void;
  onExport: () => void;
  onDelete: () => void;
  onSelectForModule?: () => void;
}

function getStatusBadge(status: string) {
  const badges = {
    draft: { icon: Clock, color: 'bg-yellow-100 text-yellow-700', label: 'Brouillon' },
    review: { icon: AlertCircle, color: 'bg-blue-100 text-blue-700', label: 'En revue' },
    validated: { icon: CheckCircle, color: 'bg-green-100 text-green-700', label: 'Validé' }
  };

  const badge = badges[status as keyof typeof badges] || badges.draft;
  const Icon = badge.icon;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${badge.color}`}>
      <Icon className="w-3 h-3" />
      {badge.label}
    </span>
  );
}

export default function CDCCard({ document, onEdit, onExport, onDelete, onSelectForModule }: CDCCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <FileText className="w-8 h-8 text-blue-600" />
        {getStatusBadge(document.status)}
      </div>

      <h3 className="font-semibold text-gray-800 mb-1 truncate">
        {document.project_name}
      </h3>
      <p className="text-sm text-gray-600 mb-1">{document.client_name}</p>
      <p className="text-xs text-gray-500 mb-3">{document.owner_direction}</p>

      <div className="text-xs text-gray-500 mb-4">
        <div>Version: {document.version}</div>
        <div>Modifié: {new Date(document.updated_at).toLocaleDateString('fr-FR')}</div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onEdit}
          className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 flex items-center justify-center gap-1"
        >
          <Edit2 className="w-3 h-3" />
          Éditer
        </button>
        <button
          onClick={onExport}
          className="px-3 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
          title="Télécharger"
        >
          <Download className="w-4 h-4" />
        </button>
        {onSelectForModule && (
          <button
            onClick={onSelectForModule}
            className="px-3 py-2 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
            title="Générer module"
          >
            <FileText className="w-4 h-4" />
          </button>
        )}
        <button
          onClick={onDelete}
          className="px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          title="Supprimer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
