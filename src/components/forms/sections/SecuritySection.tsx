import React from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { OdooModuleSpec } from '../../../types/odoo';

interface SecuritySectionProps {
  spec: OdooModuleSpec;
  isExpanded: boolean;
  onToggle: () => void;
  onChange: (spec: OdooModuleSpec) => void;
}

export default function SecuritySection({ spec, isExpanded, onToggle, onChange }: SecuritySectionProps) {
  const addGroup = () => {
    const groupId = `group_${spec.security.groups.length + 1}`;
    onChange({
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
    onChange({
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

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
      >
        <h2 className="text-xl font-semibold text-gray-900">Sécurité</h2>
        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {isExpanded && (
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
  );
}
