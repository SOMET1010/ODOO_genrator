import React from 'react';
import { X, Check } from 'lucide-react';
import { moduleTemplates, ModuleTemplate } from '../utils/moduleTemplates';
import { OdooModuleSpec } from '../types/odoo';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (spec: OdooModuleSpec) => void;
}

export default function TemplatesModal({ isOpen, onClose, onSelectTemplate }: TemplatesModalProps) {
  if (!isOpen) return null;

  const handleSelectTemplate = (template: ModuleTemplate) => {
    onSelectTemplate(template.spec);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[80vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Modèles de Modules</h2>
            <p className="text-gray-600 text-sm mt-1">
              Démarrez rapidement avec un modèle pré-configuré
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {moduleTemplates.map((template) => (
              <div
                key={template.id}
                className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-500 hover:shadow-lg transition-all group cursor-pointer"
                onClick={() => handleSelectTemplate(template)}
              >
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 flex items-center justify-center">
                  <div className="text-6xl">{template.icon}</div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">
                      {template.name}
                    </h3>
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      {template.category}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {template.description}
                  </p>

                  <div className="space-y-2 text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <Check size={14} className="text-green-600" />
                      <span>{template.spec.models.length} modèle{template.spec.models.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check size={14} className="text-green-600" />
                      <span>{template.spec.menus.length} menu{template.spec.menus.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check size={14} className="text-green-600" />
                      <span>Sécurité configurée</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectTemplate(template)}
                    className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                  >
                    Utiliser ce modèle
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              <strong>Astuce:</strong> Vous pouvez modifier tous les champs après avoir sélectionné un modèle.
              Les modèles sont là pour vous faire gagner du temps!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
