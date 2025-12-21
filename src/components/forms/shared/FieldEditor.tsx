import React from 'react';
import { Trash2, Plus } from 'lucide-react';
import { OdooField } from '../../../types/odoo';
import { normalizeTechnicalName } from '../utils/formHelpers';

interface FieldEditorProps {
  field: OdooField;
  onUpdate: (field: OdooField) => void;
  onRemove: () => void;
}

export default function FieldEditor({ field, onUpdate, onRemove }: FieldEditorProps) {
  return (
    <div className="grid grid-cols-6 gap-2 items-end bg-white p-2 rounded border border-gray-200">
      <div>
        <label className="block text-xs text-gray-600 mb-1">Nom</label>
        <input
          type="text"
          value={field.name}
          onChange={(e) => {
            const normalized = normalizeTechnicalName(e.target.value);
            onUpdate({ ...field, name: normalized });
          }}
          className="w-full px-2 py-1 text-xs border border-green-300 bg-green-50 rounded"
          title="Normalisation automatique"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-600 mb-1">Label</label>
        <input
          type="text"
          value={field.label}
          onChange={(e) => onUpdate({ ...field, label: e.target.value })}
          className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-600 mb-1">Type</label>
        <select
          value={field.type}
          onChange={(e) => onUpdate({ ...field, type: e.target.value as any })}
          className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
        >
          <option value="char">Char</option>
          <option value="text">Text</option>
          <option value="html">HTML</option>
          <option value="integer">Integer</option>
          <option value="float">Float</option>
          <option value="boolean">Boolean</option>
          <option value="date">Date</option>
          <option value="datetime">Datetime</option>
          <option value="binary">Binary</option>
          <option value="many2one">Many2one</option>
          <option value="one2many">One2many</option>
          <option value="many2many">Many2many</option>
          <option value="selection">Selection</option>
        </select>
      </div>
      {['many2one', 'one2many', 'many2many'].includes(field.type) && (
        <div>
          <label className="block text-xs text-gray-600 mb-1">Relation</label>
          <input
            type="text"
            value={field.relatedModel || ''}
            onChange={(e) => onUpdate({ ...field, relatedModel: e.target.value })}
            className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
            placeholder="res.partner"
          />
        </div>
      )}
      {field.type === 'selection' && (
        <div className="col-span-full">
          <label className="block text-xs text-gray-600 mb-1">Options de Sélection</label>
          <div className="space-y-2">
            {(field.selectionOptions || []).map((option, optIndex) => (
              <div key={optIndex} className="flex gap-2">
                <input
                  type="text"
                  value={option.key}
                  onChange={(e) => {
                    const newOptions = [...(field.selectionOptions || [])];
                    newOptions[optIndex] = { ...option, key: e.target.value };
                    onUpdate({ ...field, selectionOptions: newOptions });
                  }}
                  placeholder="clé"
                  className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded"
                />
                <input
                  type="text"
                  value={option.value}
                  onChange={(e) => {
                    const newOptions = [...(field.selectionOptions || [])];
                    newOptions[optIndex] = { ...option, value: e.target.value };
                    onUpdate({ ...field, selectionOptions: newOptions });
                  }}
                  placeholder="valeur"
                  className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded"
                />
                <button
                  type="button"
                  onClick={() => {
                    const newOptions = (field.selectionOptions || []).filter((_, i) => i !== optIndex);
                    onUpdate({ ...field, selectionOptions: newOptions });
                  }}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const newOptions = [...(field.selectionOptions || []), { key: '', value: '' }];
                onUpdate({ ...field, selectionOptions: newOptions });
              }}
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Plus size={12} /> Ajouter une option
            </button>
          </div>
        </div>
      )}
      <div className="flex gap-2 items-center">
        <label className="flex items-center text-xs">
          <input
            type="checkbox"
            checked={field.required || false}
            onChange={(e) => onUpdate({ ...field, required: e.target.checked })}
            className="mr-1"
          />
          Requis
        </label>
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onRemove}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
