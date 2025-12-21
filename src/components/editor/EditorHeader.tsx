import React from 'react';
import { Save, X, Eye } from 'lucide-react';

interface EditorHeaderProps {
  isEditing: boolean;
  showPreview: boolean;
  saving: boolean;
  onTogglePreview: () => void;
  onCancel: () => void;
  onSave: () => void;
}

export default function EditorHeader({
  isEditing,
  showPreview,
  saving,
  onTogglePreview,
  onCancel,
  onSave
}: EditorHeaderProps) {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditing ? 'Modifier l\'article' : 'Nouvel article'}
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={onTogglePreview}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Eye className="w-4 h-4" />
              {showPreview ? 'Éditeur' : 'Aperçu'}
            </button>
            <button
              onClick={onCancel}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
              Annuler
            </button>
            <button
              onClick={onSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
