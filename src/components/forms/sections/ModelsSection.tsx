import React from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { OdooModuleSpec, OdooModel, OdooField } from '../../../types/odoo';
import { normalizeTechnicalName } from '../utils/formHelpers';
import FieldEditor from '../shared/FieldEditor';

interface ModelsSectionProps {
  spec: OdooModuleSpec;
  isExpanded: boolean;
  onToggle: () => void;
  onChange: (spec: OdooModuleSpec) => void;
}

export default function ModelsSection({ spec, isExpanded, onToggle, onChange }: ModelsSectionProps) {
  const addModel = () => {
    const modelCount = spec.models.length + 1;
    const newModel: OdooModel = {
      name: `model_${modelCount}`,
      description: 'Nouveau Modèle',
      tableName: `x_model_${modelCount}`,
      fields: [
        { name: 'name', label: 'Nom', type: 'char', required: true }
      ]
    };
    onChange({ ...spec, models: [...spec.models, newModel] });
  };

  const removeModel = (index: number) => {
    if (spec.models.length <= 1) {
      alert('Au moins un modèle est requis. Vous ne pouvez pas supprimer le dernier modèle.');
      return;
    }
    const newModels = spec.models.filter((_, i) => i !== index);
    onChange({ ...spec, models: newModels });
  };

  const updateModel = (index: number, model: OdooModel) => {
    const newModels = [...spec.models];
    newModels[index] = model;
    onChange({ ...spec, models: newModels });
  };

  const addField = (modelIndex: number) => {
    const newField: OdooField = {
      name: `field_${spec.models[modelIndex].fields.length + 1}`,
      label: 'Nouveau Champ',
      type: 'char'
    };
    const newModels = [...spec.models];
    newModels[modelIndex].fields.push(newField);
    onChange({ ...spec, models: newModels });
  };

  const removeField = (modelIndex: number, fieldIndex: number) => {
    const newModels = [...spec.models];
    if (newModels[modelIndex].fields.length <= 1) {
      alert('Au moins un champ est requis par modèle. Vous ne pouvez pas supprimer le dernier champ.');
      return;
    }
    newModels[modelIndex].fields = newModels[modelIndex].fields.filter((_, i) => i !== fieldIndex);
    onChange({ ...spec, models: newModels });
  };

  const updateField = (modelIndex: number, fieldIndex: number, field: OdooField) => {
    const newModels = [...spec.models];
    newModels[modelIndex].fields[fieldIndex] = field;
    onChange({ ...spec, models: newModels });
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${spec.models.length === 0 ? 'border-red-300' : 'border-gray-200'}`}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
      >
        <div className="flex items-center gap-2">
          <h2 className={`text-xl font-semibold ${spec.models.length === 0 ? 'text-red-600' : 'text-gray-900'}`}>
            Modèles ({spec.models.length})
          </h2>
          {spec.models.length === 0 && (
            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">Requis</span>
          )}
        </div>
        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          {spec.models.length === 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
              <p className="text-red-700 font-medium mb-2">Aucun modèle défini</p>
              <p className="text-sm text-red-600 mb-3">Au moins un modèle est requis pour générer un module Odoo valide.</p>
              <button
                type="button"
                onClick={addModel}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                <Plus size={16} />
                Ajouter un modèle
              </button>
            </div>
          )}
          {spec.models.map((model, modelIndex) => (
            <div key={modelIndex} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Modèle {modelIndex + 1}</h3>
                <button
                  type="button"
                  onClick={() => removeModel(modelIndex)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Nom
                  </label>
                  <input
                    type="text"
                    value={model.name}
                    onChange={(e) => {
                      const normalized = normalizeTechnicalName(e.target.value);
                      updateModel(modelIndex, { ...model, name: normalized });
                    }}
                    className="w-full px-2 py-1 text-sm border border-green-300 bg-green-50 rounded focus:ring-2 focus:ring-green-500"
                    title="Normalisation automatique"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={model.description}
                    onChange={(e) => updateModel(modelIndex, { ...model, description: e.target.value })}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Table
                  </label>
                  <input
                    type="text"
                    value={model.tableName}
                    onChange={(e) => {
                      const normalized = normalizeTechnicalName(e.target.value);
                      updateModel(modelIndex, { ...model, tableName: normalized });
                    }}
                    className="w-full px-2 py-1 text-sm border border-green-300 bg-green-50 rounded focus:ring-2 focus:ring-green-500"
                    title="Normalisation automatique"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Champs ({model.fields.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => addField(modelIndex)}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Plus size={14} /> Ajouter
                  </button>
                </div>

                {model.fields.map((field, fieldIndex) => (
                  <FieldEditor
                    key={fieldIndex}
                    field={field}
                    onUpdate={(updatedField) => updateField(modelIndex, fieldIndex, updatedField)}
                    onRemove={() => removeField(modelIndex, fieldIndex)}
                  />
                ))}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addModel}
            className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 flex items-center justify-center gap-2"
          >
            <Plus size={18} /> Ajouter un Modèle
          </button>
        </div>
      )}
    </div>
  );
}
