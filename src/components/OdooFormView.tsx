import React, { useState } from 'react';
import { OdooModel, OdooField } from '../types/odoo';
import { Save, X, Edit } from 'lucide-react';

interface OdooFormViewProps {
  model: OdooModel;
  recordId: number | null;
  onCancel: () => void;
  onSave: () => void;
}

export default function OdooFormView({ model, recordId, onCancel, onSave }: OdooFormViewProps) {
  const [editMode, setEditMode] = useState(!recordId);

  const renderField = (field: OdooField) => {
    const isReadonly = !editMode;

    switch (field.type) {
      case 'char':
        return (
          <input
            type="text"
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            placeholder={field.label}
            disabled={isReadonly}
            defaultValue={recordId ? `${field.label} exemple` : ''}
          />
        );

      case 'text':
      case 'html':
        return (
          <textarea
            rows={4}
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            placeholder={field.label}
            disabled={isReadonly}
            defaultValue={recordId ? 'Texte d\'exemple pour ce champ' : ''}
          />
        );

      case 'integer':
        return (
          <input
            type="number"
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            placeholder={field.label}
            disabled={isReadonly}
            defaultValue={recordId ? '42' : ''}
          />
        );

      case 'float':
        return (
          <input
            type="number"
            step="0.01"
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            placeholder={field.label}
            disabled={isReadonly}
            defaultValue={recordId ? '123.45' : ''}
          />
        );

      case 'boolean':
        return (
          <div className="flex items-center">
            <input
              type="checkbox"
              className="w-4 h-4 text-[#714B67] rounded focus:ring-[#714B67]"
              disabled={isReadonly}
              defaultChecked={recordId ? true : false}
            />
            <span className="ml-2 text-sm text-gray-600">Actif</span>
          </div>
        );

      case 'date':
        return (
          <input
            type="date"
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            disabled={isReadonly}
            defaultValue={recordId ? new Date().toISOString().split('T')[0] : ''}
          />
        );

      case 'datetime':
        return (
          <input
            type="datetime-local"
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            disabled={isReadonly}
            defaultValue={recordId ? new Date().toISOString().slice(0, 16) : ''}
          />
        );

      case 'selection':
        return (
          <select
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            disabled={isReadonly}
            defaultValue={recordId ? 'en_cours' : ''}
          >
            <option value="">Sélectionner...</option>
            <option value="brouillon">Brouillon</option>
            <option value="en_cours">En cours</option>
            <option value="termine">Terminé</option>
            <option value="annule">Annulé</option>
          </select>
        );

      case 'many2one':
        return (
          <div className="relative">
            <input
              type="text"
              className={`w-full px-3 py-2 border rounded ${
                isReadonly
                  ? 'bg-gray-50 text-gray-700 border-gray-200'
                  : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
              }`}
              placeholder={`Rechercher ${field.label}...`}
              disabled={isReadonly}
              defaultValue={recordId ? `Référence exemple` : ''}
            />
          </div>
        );

      case 'many2many':
        return (
          <div className={`w-full px-3 py-2 border rounded min-h-[100px] ${
            isReadonly
              ? 'bg-gray-50 border-gray-200'
              : 'border-gray-300 focus-within:ring-2 focus-within:ring-[#714B67] focus-within:border-transparent'
          }`}>
            {recordId && (
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center px-2 py-1 bg-gray-200 text-gray-700 rounded text-sm">
                  Tag 1
                  {!isReadonly && <X className="w-3 h-3 ml-1 cursor-pointer" />}
                </span>
                <span className="inline-flex items-center px-2 py-1 bg-gray-200 text-gray-700 rounded text-sm">
                  Tag 2
                  {!isReadonly && <X className="w-3 h-3 ml-1 cursor-pointer" />}
                </span>
              </div>
            )}
            {!isReadonly && (
              <input
                type="text"
                className="w-full mt-2 outline-none"
                placeholder="Ajouter..."
              />
            )}
          </div>
        );

      case 'one2many':
        return (
          <div className="border border-gray-300 rounded">
            <div className="bg-gray-50 px-4 py-2 border-b border-gray-300 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">{field.label}</span>
              {!isReadonly && (
                <button className="text-[#714B67] hover:text-[#875A7B] text-sm">
                  Ajouter une ligne
                </button>
              )}
            </div>
            <div className="p-4">
              {recordId ? (
                <div className="text-sm text-gray-600">2 lignes</div>
              ) : (
                <div className="text-sm text-gray-500 italic">Aucune ligne</div>
              )}
            </div>
          </div>
        );

      case 'binary':
        return (
          <div className="border-2 border-dashed border-gray-300 rounded p-4 text-center">
            {isReadonly ? (
              recordId ? (
                <div>
                  <div className="text-sm text-gray-600 mb-2">Fichier attaché</div>
                  <button className="text-[#714B67] hover:text-[#875A7B] text-sm">
                    Télécharger
                  </button>
                </div>
              ) : (
                <div className="text-sm text-gray-500">Aucun fichier</div>
              )
            ) : (
              <div>
                <input type="file" className="hidden" id={`file-${field.name}`} />
                <label
                  htmlFor={`file-${field.name}`}
                  className="text-[#714B67] hover:text-[#875A7B] cursor-pointer text-sm"
                >
                  Choisir un fichier
                </label>
              </div>
            )}
          </div>
        );

      default:
        return (
          <input
            type="text"
            className={`w-full px-3 py-2 border rounded ${
              isReadonly
                ? 'bg-gray-50 text-gray-700 border-gray-200'
                : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent'
            }`}
            placeholder={field.label}
            disabled={isReadonly}
          />
        );
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between bg-gray-50">
            <h3 className="text-lg font-medium text-gray-900">
              {recordId ? 'Modifier' : 'Créer'} {model.name}
            </h3>
            <div className="flex items-center gap-2">
              {recordId && !editMode && (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-4 py-2 text-[#714B67] hover:bg-gray-100 rounded flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Modifier
                </button>
              )}
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {model.fields.map((field) => (
                <div
                  key={field.name}
                  className={
                    field.type === 'text' ||
                    field.type === 'html' ||
                    field.type === 'one2many' ||
                    field.type === 'many2many'
                      ? 'md:col-span-2'
                      : ''
                  }
                >
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {renderField(field)}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 flex items-center justify-between">
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-100 flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Annuler
            </button>
            {editMode && (
              <button
                onClick={onSave}
                className="px-4 py-2 bg-[#714B67] hover:bg-[#875A7B] text-white rounded flex items-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4" />
                Enregistrer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
