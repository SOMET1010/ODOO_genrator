import React from 'react';
import { Save, X } from 'lucide-react';
import { KnowledgeCategory } from '../../types/knowledge';

interface CategoryFormProps {
  categoryForm: {
    name: string;
    description: string;
    icon: string;
    color: string;
    display_order: number;
  };
  editingCategory: KnowledgeCategory | null;
  iconOptions: string[];
  onFormChange: (form: any) => void;
  onSave: () => void;
  onCancel: () => void;
}

export default function CategoryForm({
  categoryForm,
  editingCategory,
  iconOptions,
  onFormChange,
  onSave,
  onCancel
}: CategoryFormProps) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">
        {editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Nom</label>
          <input
            type="text"
            value={categoryForm.name}
            onChange={(e) => onFormChange({ ...categoryForm, name: e.target.value })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
          <textarea
            value={categoryForm.description}
            onChange={(e) => onFormChange({ ...categoryForm, description: e.target.value })}
            rows={2}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Icône</label>
            <select
              value={categoryForm.icon}
              onChange={(e) => onFormChange({ ...categoryForm, icon: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {iconOptions.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Couleur</label>
            <input
              type="color"
              value={categoryForm.color}
              onChange={(e) => onFormChange({ ...categoryForm, color: e.target.value })}
              className="w-full h-10 border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Ordre d'affichage</label>
          <input
            type="number"
            value={categoryForm.display_order}
            onChange={(e) => onFormChange({ ...categoryForm, display_order: parseInt(e.target.value) || 0 })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={onSave}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
