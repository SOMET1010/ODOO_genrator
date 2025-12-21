import React from 'react';
import { Save, X } from 'lucide-react';
import { KnowledgeTag } from '../../types/knowledge';

interface TagFormProps {
  tagForm: {
    name: string;
    color: string;
  };
  editingTag: KnowledgeTag | null;
  onFormChange: (form: any) => void;
  onSave: () => void;
  onCancel: () => void;
}

export default function TagForm({
  tagForm,
  editingTag,
  onFormChange,
  onSave,
  onCancel
}: TagFormProps) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">
        {editingTag ? 'Modifier le tag' : 'Nouveau tag'}
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Nom</label>
          <input
            type="text"
            value={tagForm.name}
            onChange={(e) => onFormChange({ ...tagForm, name: e.target.value })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Couleur</label>
          <input
            type="color"
            value={tagForm.color}
            onChange={(e) => onFormChange({ ...tagForm, color: e.target.value })}
            className="w-full h-10 border border-slate-300 rounded-lg"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={onSave}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            Enregistrer
          </button>
          <button
            onClick={onCancel}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}
