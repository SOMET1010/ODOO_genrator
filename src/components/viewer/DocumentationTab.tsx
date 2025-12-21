import React from 'react';
import { Info } from 'lucide-react';
import { ImportedModule } from '../../utils/moduleLibrary';

interface DocumentationTabProps {
  module: ImportedModule;
}

export default function DocumentationTab({ module }: DocumentationTabProps) {
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start gap-4">
            <Info size={24} className="text-blue-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Informations du module
              </h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Nom</dt>
                  <dd className="text-base text-gray-900">{module.name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Nom technique</dt>
                  <dd className="text-base font-mono text-gray-900">{module.technical_name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Version</dt>
                  <dd className="text-base text-gray-900">{module.version} (Odoo {module.odoo_version})</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Auteur</dt>
                  <dd className="text-base text-gray-900">{module.author || 'Non spécifié'}</dd>
                </div>
                {module.website && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Site web</dt>
                    <dd className="text-base text-blue-600">
                      <a href={module.website} target="_blank" rel="noopener noreferrer">
                        {module.website}
                      </a>
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-gray-500">Licence</dt>
                  <dd className="text-base text-gray-900">{module.license}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Catégorie</dt>
                  <dd className="text-base text-gray-900">{module.category}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-3">Résumé</h3>
          <p className="text-gray-700">{module.summary || 'Aucun résumé disponible'}</p>
        </div>

        {module.description && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">Description</h3>
            <div className="text-gray-700 whitespace-pre-wrap">{module.description}</div>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-3">Dépendances</h3>
          <div className="flex flex-wrap gap-2">
            {module.spec.depends.map((dep) => (
              <span key={dep} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                {dep}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-3">Statistiques</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-purple-600">{module.model_count}</div>
              <div className="text-sm text-gray-600 mt-1">Modèles</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-purple-600">{module.file_count}</div>
              <div className="text-sm text-gray-600 mt-1">Fichiers</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-purple-600">{module.spec.menus.length}</div>
              <div className="text-sm text-gray-600 mt-1">Menus</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-purple-600">
                {module.spec.security.groups.length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Groupes</div>
            </div>
          </div>
        </div>

        {module.import_warnings.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
            <h3 className="text-lg font-bold text-yellow-900 mb-3">
              Avertissements d'import
            </h3>
            <ul className="list-disc list-inside space-y-1 text-yellow-800">
              {module.import_warnings.map((warning, index) => (
                <li key={index} className="text-sm">{warning}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
