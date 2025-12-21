import React from 'react';
import { DebugReport } from '../../../utils/debugger';

interface MetricsTabProps {
  debugReport: DebugReport;
}

export default function MetricsTab({ debugReport }: MetricsTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-3xl font-bold text-purple-600">{debugReport.metrics.totalModels}</div>
          <div className="text-sm text-gray-600 mt-1">Modèles</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-3xl font-bold text-purple-600">{debugReport.metrics.totalFields}</div>
          <div className="text-sm text-gray-600 mt-1">Champs</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-3xl font-bold text-purple-600">{debugReport.metrics.totalFiles}</div>
          <div className="text-sm text-gray-600 mt-1">Fichiers</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Complexité par modèle</h3>
        <div className="space-y-3">
          {Object.entries(debugReport.metrics.modelComplexity).map(([model, complexity]) => (
            <div key={model}>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-700">{model}</span>
                <span className="text-sm font-medium">{complexity} champs</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    complexity > 30 ? 'bg-red-600' : complexity > 15 ? 'bg-yellow-600' : 'bg-green-600'
                  }`}
                  style={{ width: `${Math.min((complexity / 50) * 100, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Vues</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-2xl font-bold text-gray-900">{debugReport.metrics.views.form}</div>
            <div className="text-sm text-gray-600">Formulaires</div>
          </div>
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-2xl font-bold text-gray-900">{debugReport.metrics.views.list}</div>
            <div className="text-sm text-gray-600">Listes</div>
          </div>
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-2xl font-bold text-gray-900">{debugReport.metrics.views.kanban}</div>
            <div className="text-sm text-gray-600">Kanban</div>
          </div>
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-2xl font-bold text-gray-900">{debugReport.metrics.views.calendar}</div>
            <div className="text-sm text-gray-600">Calendrier</div>
          </div>
        </div>
      </div>
    </div>
  );
}
