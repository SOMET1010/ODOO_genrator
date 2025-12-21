import React from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { OdooModuleSpec, OdooMenu } from '../../../types/odoo';

interface MenusSectionProps {
  spec: OdooModuleSpec;
  isExpanded: boolean;
  onToggle: () => void;
  onChange: (spec: OdooModuleSpec) => void;
}

export default function MenusSection({ spec, isExpanded, onToggle, onChange }: MenusSectionProps) {
  const addMenu = () => {
    const newMenu: OdooMenu = {
      name: `Menu ${spec.menus.length + 1}`,
      sequence: (spec.menus.length + 1) * 10
    };
    onChange({ ...spec, menus: [...spec.menus, newMenu] });
  };

  const removeMenu = (index: number) => {
    const newMenus = spec.menus.filter((_, i) => i !== index);
    onChange({ ...spec, menus: newMenus });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
      >
        <h2 className="text-xl font-semibold text-gray-900">Menus ({spec.menus.length})</h2>
        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {isExpanded && (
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
                      onChange({ ...spec, menus: newMenus });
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
                      onChange({ ...spec, menus: newMenus });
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
                      onChange({ ...spec, menus: newMenus });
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
                      onChange({ ...spec, menus: newMenus });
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
  );
}
