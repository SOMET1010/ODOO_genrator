import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { OdooModuleSpec } from '../../../types/odoo';
import { normalizeTechnicalName } from '../utils/formHelpers';

interface BasicInfoSectionProps {
  spec: OdooModuleSpec;
  isExpanded: boolean;
  onToggle: () => void;
  onChange: (spec: OdooModuleSpec) => void;
}

export default function BasicInfoSection({ spec, isExpanded, onToggle, onChange }: BasicInfoSectionProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
      >
        <h2 className="text-xl font-semibold text-gray-900">Informations de Base</h2>
        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {isExpanded && (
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
                  onChange({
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
                  onChange({ ...spec, technicalName: normalized });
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
                onChange={(e) => onChange({ ...spec, odooVersion: e.target.value as '17.0' | '18.0' | '19.0' })}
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
                onChange={(e) => onChange({ ...spec, version: e.target.value })}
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
                onChange={(e) => onChange({ ...spec, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Licence
              </label>
              <select
                value={spec.license}
                onChange={(e) => onChange({ ...spec, license: e.target.value as 'LGPL-3' | 'AGPL-3' | 'OPL-1' })}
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
              onChange={(e) => onChange({ ...spec, summary: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={spec.description}
              onChange={(e) => onChange({ ...spec, description: e.target.value })}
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
                onChange={(e) => onChange({ ...spec, author: e.target.value })}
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
                onChange={(e) => onChange({ ...spec, website: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
