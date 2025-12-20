import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, Edit3 } from 'lucide-react';
import { OdooModuleSpec, OdooModel, OdooField, OdooMenu } from '../types/odoo';
import { validateModuleSpec, ValidationError } from '../utils/validation';
import ValidationErrors from './ValidationErrors';

interface ModuleFormProps {
  onGenerate: (spec: OdooModuleSpec) => void;
  initialSpec?: OdooModuleSpec | null;
  isEditMode?: boolean;
}

const defaultSpec: OdooModuleSpec = {
  name: 'Mon Module',
  technicalName: 'mon_module',
  version: '19.0.1.0.0',
  odooVersion: '19.0',
  category: 'Custom',
  summary: 'Module personnalisé',
  description: 'Description détaillée du module',
  author: 'Votre Entreprise',
  website: 'https://www.example.com',
  license: 'LGPL-3',
  depends: ['base'],
  models: [
    {
      name: 'custom_model',
      description: 'Modèle Personnalisé',
      tableName: 'x_custom_model',
      fields: [
        { name: 'name', label: 'Nom', type: 'char', required: true },
        { name: 'description', label: 'Description', type: 'text' }
      ]
    }
  ],
  views: {},
  menus: [],
  security: {
    groups: [],
    rules: []
  }
};

export default function ModuleForm({ onGenerate, initialSpec, isEditMode = false }: ModuleFormProps) {
  const [spec, setSpec] = useState<OdooModuleSpec>(() => {
    const initial = initialSpec || defaultSpec;
    if (initial.models.length === 0) {
      return {
        ...initial,
        models: [{
          name: 'custom_model',
          description: 'Modèle Personnalisé',
          tableName: 'x_custom_model',
          fields: [
            { name: 'name', label: 'Nom', type: 'char', required: true }
          ]
        }]
      };
    }
    return initial;
  });
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  useEffect(() => {
    if (initialSpec) {
      const specWithModels = initialSpec.models.length === 0
        ? {
            ...initialSpec,
            models: [{
              name: 'custom_model',
              description: 'Modèle Personnalisé',
              tableName: 'x_custom_model',
              fields: [
                { name: 'name', label: 'Nom', type: 'char', required: true }
              ]
            }]
          }
        : initialSpec;
      setSpec(specWithModels);
    }
  }, [initialSpec]);

  const normalizeTechnicalName = (name: string): string => {
    if (!name || name.trim().length === 0) {
      return 'module';
    }

    const normalized = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/^[0-9_]+/, '')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');

    if (normalized.length === 0) {
      return 'module';
    }

    if (!/^[a-z]/.test(normalized)) {
      return 'm_' + normalized;
    }

    return normalized;
  };

  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    models: true,
    menus: true,
    security: true
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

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
    setSpec({ ...spec, models: [...spec.models, newModel] });
  };

  const removeModel = (index: number) => {
    if (spec.models.length <= 1) {
      alert('Au moins un modèle est requis. Vous ne pouvez pas supprimer le dernier modèle.');
      return;
    }
    const newModels = spec.models.filter((_, i) => i !== index);
    setSpec({ ...spec, models: newModels });
  };

  const updateModel = (index: number, model: OdooModel) => {
    const newModels = [...spec.models];
    newModels[index] = model;
    setSpec({ ...spec, models: newModels });
  };

  const addField = (modelIndex: number) => {
    const newField: OdooField = {
      name: `field_${spec.models[modelIndex].fields.length + 1}`,
      label: 'Nouveau Champ',
      type: 'char'
    };
    const newModels = [...spec.models];
    newModels[modelIndex].fields.push(newField);
    setSpec({ ...spec, models: newModels });
  };

  const removeField = (modelIndex: number, fieldIndex: number) => {
    const newModels = [...spec.models];
    if (newModels[modelIndex].fields.length <= 1) {
      alert('Au moins un champ est requis par modèle. Vous ne pouvez pas supprimer le dernier champ.');
      return;
    }
    newModels[modelIndex].fields = newModels[modelIndex].fields.filter((_, i) => i !== fieldIndex);
    setSpec({ ...spec, models: newModels });
  };

  const updateField = (modelIndex: number, fieldIndex: number, field: OdooField) => {
    const newModels = [...spec.models];
    newModels[modelIndex].fields[fieldIndex] = field;
    setSpec({ ...spec, models: newModels });
  };

  const addMenu = () => {
    const newMenu: OdooMenu = {
      name: `Menu ${spec.menus.length + 1}`,
      sequence: (spec.menus.length + 1) * 10
    };
    setSpec({ ...spec, menus: [...spec.menus, newMenu] });
  };

  const removeMenu = (index: number) => {
    const newMenus = spec.menus.filter((_, i) => i !== index);
    setSpec({ ...spec, menus: newMenus });
  };

  const addGroup = () => {
    const groupId = `group_${spec.security.groups.length + 1}`;
    setSpec({
      ...spec,
      security: {
        ...spec.security,
        groups: [...spec.security.groups, {
          id: groupId,
          name: `Groupe ${spec.security.groups.length + 1}`,
          category: 'base.module_category_hidden'
        }]
      }
    });
  };

  const addAccessRule = () => {
    if (spec.models.length === 0) {
      alert('Ajoutez d\'abord un modèle');
      return;
    }
    setSpec({
      ...spec,
      security: {
        ...spec.security,
        rules: [...spec.security.rules, {
          model: spec.models[0].tableName,
          groups: ['base.group_user'],
          permissions: ['read', 'write', 'create', 'unlink']
        }]
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (spec.models.length === 0) {
      setValidationErrors([{ field: 'models', message: 'Au moins un modèle est requis' }]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const normalizedSpec = {
      ...spec,
      technicalName: normalizeTechnicalName(spec.technicalName),
      models: spec.models
        .filter(model => model.fields.length > 0)
        .map(model => ({
          ...model,
          name: normalizeTechnicalName(model.name),
          tableName: normalizeTechnicalName(model.tableName),
          fields: model.fields.map(field => ({
            ...field,
            name: normalizeTechnicalName(field.name)
          }))
        }))
    };

    if (normalizedSpec.models.length === 0) {
      setValidationErrors([{ field: 'models', message: 'Au moins un modèle avec des champs est requis' }]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSpec(normalizedSpec);

    const errors = validateModuleSpec(normalizedSpec);
    if (errors.length > 0) {
      setValidationErrors(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setValidationErrors([]);
    onGenerate(normalizedSpec);
  };

  return (
    <>
      <ValidationErrors
        errors={validationErrors}
        onClose={() => setValidationErrors([])}
      />
      {isEditMode && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
          <Edit3 className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-900">Editing Mode</p>
            <p className="text-sm text-blue-700">
              You are editing an existing module. Custom code will be preserved when regenerating.
            </p>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <button
          type="button"
          onClick={() => toggleSection('basic')}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
        >
          <h2 className="text-xl font-semibold text-gray-900">Informations de Base</h2>
          {expandedSections.basic ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {expandedSections.basic && (
          <div className="px-6 pb-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom du Module
                </label>
                <input
                  type="text"
                  value={spec.name}
                  onChange={(e) => {
                    const newName = e.target.value;
                    const normalizedTechnical = normalizeTechnicalName(newName);
                    setSpec({
                      ...spec,
                      name: newName,
                      technicalName: normalizedTechnical || spec.technicalName
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom Technique
                </label>
                <input
                  type="text"
                  value={spec.technicalName}
                  onChange={(e) => {
                    const normalized = normalizeTechnicalName(e.target.value);
                    setSpec({ ...spec, technicalName: normalized });
                  }}
                  className="w-full px-3 py-2 border border-green-300 bg-green-50 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="mon_module"
                  required
                />
                <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                  Normalisation automatique active
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Version Odoo Cible
                </label>
                <select
                  value={spec.odooVersion}
                  onChange={(e) => setSpec({ ...spec, odooVersion: e.target.value as '17.0' | '18.0' | '19.0' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="17.0">Odoo 17.0</option>
                  <option value="18.0">Odoo 18.0</option>
                  <option value="19.0">Odoo 19.0</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Version du Module
                </label>
                <input
                  type="text"
                  value={spec.version}
                  onChange={(e) => setSpec({ ...spec, version: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catégorie
                </label>
                <input
                  type="text"
                  value={spec.category}
                  onChange={(e) => setSpec({ ...spec, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Licence
                </label>
                <select
                  value={spec.license}
                  onChange={(e) => setSpec({ ...spec, license: e.target.value as 'LGPL-3' | 'AGPL-3' | 'OPL-1' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="LGPL-3">LGPL-3</option>
                  <option value="AGPL-3">AGPL-3</option>
                  <option value="OPL-1">OPL-1</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Résumé
              </label>
              <input
                type="text"
                value={spec.summary}
                onChange={(e) => setSpec({ ...spec, summary: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={spec.description}
                onChange={(e) => setSpec({ ...spec, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Auteur
                </label>
                <input
                  type="text"
                  value={spec.author}
                  onChange={(e) => setSpec({ ...spec, author: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Site Web
                </label>
                <input
                  type="url"
                  value={spec.website}
                  onChange={(e) => setSpec({ ...spec, website: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={`bg-white rounded-lg shadow-sm border ${spec.models.length === 0 ? 'border-red-300' : 'border-gray-200'}`}>
        <button
          type="button"
          onClick={() => toggleSection('models')}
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
          {expandedSections.models ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {expandedSections.models && (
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
                    <div key={fieldIndex} className="grid grid-cols-6 gap-2 items-end bg-white p-2 rounded border border-gray-200">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Nom</label>
                        <input
                          type="text"
                          value={field.name}
                          onChange={(e) => {
                            const normalized = normalizeTechnicalName(e.target.value);
                            updateField(modelIndex, fieldIndex, { ...field, name: normalized });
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
                          onChange={(e) => updateField(modelIndex, fieldIndex, { ...field, label: e.target.value })}
                          className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Type</label>
                        <select
                          value={field.type}
                          onChange={(e) => updateField(modelIndex, fieldIndex, { ...field, type: e.target.value as any })}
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
                            onChange={(e) => updateField(modelIndex, fieldIndex, { ...field, relatedModel: e.target.value })}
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
                                    updateField(modelIndex, fieldIndex, { ...field, selectionOptions: newOptions });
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
                                    updateField(modelIndex, fieldIndex, { ...field, selectionOptions: newOptions });
                                  }}
                                  placeholder="valeur"
                                  className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newOptions = (field.selectionOptions || []).filter((_, i) => i !== optIndex);
                                    updateField(modelIndex, fieldIndex, { ...field, selectionOptions: newOptions });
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
                                updateField(modelIndex, fieldIndex, { ...field, selectionOptions: newOptions });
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
                            onChange={(e) => updateField(modelIndex, fieldIndex, { ...field, required: e.target.checked })}
                            className="mr-1"
                          />
                          Requis
                        </label>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeField(modelIndex, fieldIndex)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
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

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <button
          type="button"
          onClick={() => toggleSection('menus')}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
        >
          <h2 className="text-xl font-semibold text-gray-900">Menus ({spec.menus.length})</h2>
          {expandedSections.menus ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {expandedSections.menus && (
          <div className="px-6 pb-6 space-y-3">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Info:</strong> Un menu principal et des sous-menus sont générés automatiquement pour chaque modèle.
                Les menus ci-dessous sont optionnels et permettent d'ajouter des menus personnalisés.
              </p>
            </div>
            {spec.menus.map((menu, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Nom du Menu</label>
                    <input
                      type="text"
                      value={menu.name}
                      onChange={(e) => {
                        const newMenus = [...spec.menus];
                        newMenus[index] = { ...menu, name: e.target.value };
                        setSpec({ ...spec, menus: newMenus });
                      }}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                    />
                  </div>
                  <div className="w-24">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Séquence</label>
                    <input
                      type="number"
                      value={menu.sequence}
                      onChange={(e) => {
                        const newMenus = [...spec.menus];
                        newMenus[index] = { ...menu, sequence: parseInt(e.target.value) };
                        setSpec({ ...spec, menus: newMenus });
                      }}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeMenu(index)}
                    className="text-red-600 hover:text-red-700 pb-1"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Menu Parent (optionnel)
                    </label>
                    <input
                      type="text"
                      value={menu.parent || ''}
                      onChange={(e) => {
                        const newMenus = [...spec.menus];
                        newMenus[index] = { ...menu, parent: e.target.value || undefined };
                        setSpec({ ...spec, menus: newMenus });
                      }}
                      placeholder={`${spec.technicalName}_main_menu`}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Action (optionnel)
                    </label>
                    <input
                      type="text"
                      value={menu.action || ''}
                      onChange={(e) => {
                        const newMenus = [...spec.menus];
                        newMenus[index] = { ...menu, action: e.target.value || undefined };
                        setSpec({ ...spec, menus: newMenus });
                      }}
                      placeholder="action_model_name"
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addMenu}
              className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 flex items-center justify-center gap-2"
            >
              <Plus size={18} /> Ajouter un Menu
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <button
          type="button"
          onClick={() => toggleSection('security')}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
        >
          <h2 className="text-xl font-semibold text-gray-900">Sécurité</h2>
          {expandedSections.security ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {expandedSections.security && (
          <div className="px-6 pb-6 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-700">Groupes</h3>
                <button
                  type="button"
                  onClick={addGroup}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus size={14} /> Ajouter
                </button>
              </div>
              <div className="text-sm text-gray-600">
                {spec.security.groups.length} groupe(s) défini(s)
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-700">Règles d'Accès</h3>
                <button
                  type="button"
                  onClick={addAccessRule}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus size={14} /> Ajouter
                </button>
              </div>
              <div className="text-sm text-gray-600">
                {spec.security.rules.length} règle(s) d'accès définie(s)
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all"
        >
          {isEditMode ? 'Regenerate Module' : 'Générer le Module'}
        </button>
      </div>
    </form>
    </>
  );
}
