import React from 'react';
import { OdooModuleSpec } from '../../types/odoo';

interface SecurityTabProps {
  security: OdooModuleSpec['security'];
}

export default function SecurityTab({ security }: SecurityTabProps) {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">Configuration de sécurité</h3>
        <p className="text-gray-600">
          Groupes d'utilisateurs et règles d'accès définies dans ce module
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
          <h4 className="text-lg font-bold text-gray-900 mb-4">
            Groupes ({security.groups.length})
          </h4>
          {security.groups.length > 0 ? (
            <div className="space-y-3">
              {security.groups.map((group) => (
                <div key={group.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{group.name}</div>
                    <div className="text-sm text-gray-600">ID: {group.id}</div>
                  </div>
                  <span className="text-xs text-gray-500">{group.category}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Aucun groupe défini</p>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
          <h4 className="text-lg font-bold text-gray-900 mb-4">
            Règles d'accès ({security.rules.length})
          </h4>
          {security.rules.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Modèle</th>
                  <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Groupes</th>
                  <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Permissions</th>
                </tr>
              </thead>
              <tbody>
                {security.rules.map((rule, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-2 px-3 text-sm font-mono text-gray-900">{rule.model}</td>
                    <td className="py-2 px-3 text-sm text-gray-700">
                      {rule.groups.join(', ') || 'Tous'}
                    </td>
                    <td className="py-2 px-3 text-sm">
                      <div className="flex gap-1">
                        {rule.permissions.map((perm) => (
                          <span key={perm} className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                            {perm}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 text-sm">Aucune règle d'accès définie</p>
          )}
        </div>
      </div>
    </div>
  );
}
