import React from 'react';
import { OdooModel } from '../../types/odoo';

interface ModelsTabProps {
  models: OdooModel[];
}

export default function ModelsTab({ models }: ModelsTabProps) {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Modèles définis ({models.length})
        </h3>
        <p className="text-gray-600">
          Liste complète des modèles Odoo et leurs champs
        </p>
      </div>

      <div className="space-y-6">
        {models.map((model) => (
          <div key={model.name} className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h4 className="text-lg font-bold text-gray-900">{model.name}</h4>
              <p className="text-sm text-gray-600 mt-1">{model.description}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                <span>Table: {model.tableName}</span>
                {model.inherits && <span>Hérite de: {model.inherits}</span>}
                <span>{model.fields.length} champs</span>
              </div>
            </div>
            <div className="p-6">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Champ</th>
                    <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Type</th>
                    <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Libellé</th>
                    <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Options</th>
                  </tr>
                </thead>
                <tbody>
                  {model.fields.map((field) => (
                    <tr key={field.name} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2 px-3 text-sm font-mono text-gray-900">{field.name}</td>
                      <td className="py-2 px-3 text-sm">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                          {field.type}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-sm text-gray-700">{field.label}</td>
                      <td className="py-2 px-3 text-sm text-gray-600">
                        <div className="flex gap-2">
                          {field.required && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs">
                              Requis
                            </span>
                          )}
                          {field.readonly && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                              Lecture seule
                            </span>
                          )}
                          {field.relatedModel && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                              → {field.relatedModel}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
