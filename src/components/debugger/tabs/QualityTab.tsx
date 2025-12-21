import React from 'react';
import { DebugReport } from '../../../utils/debugger';

interface QualityTabProps {
  debugReport: DebugReport;
}

export default function QualityTab({ debugReport }: QualityTabProps) {
  const qualityMetrics = [
    { label: 'Score global', value: debugReport.codeQuality.score, color: 'purple' },
    { label: 'Maintenabilité', value: debugReport.codeQuality.maintainability, color: 'blue' },
    { label: 'Lisibilité', value: debugReport.codeQuality.readability, color: 'indigo' },
    { label: 'Documentation', value: debugReport.codeQuality.documentation, color: 'cyan' },
    { label: 'Testabilité', value: debugReport.codeQuality.testability, color: 'teal' },
    { label: 'Sécurité', value: debugReport.codeQuality.security, color: 'green' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Indicateurs de qualité</h3>
        <div className="space-y-6">
          {qualityMetrics.map((metric) => (
            <div key={metric.label}>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{metric.label}</span>
                <span className={`text-sm font-bold text-${metric.color}-600`}>
                  {metric.value.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`bg-${metric.color}-600 h-3 rounded-full transition-all`}
                  style={{ width: `${metric.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
