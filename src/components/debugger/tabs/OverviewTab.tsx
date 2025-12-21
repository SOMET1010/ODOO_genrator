import React from 'react';
import { TrendingUp, Zap, Code, Info, CheckCircle } from 'lucide-react';
import { DebugReport } from '../../../utils/debugger';
import { AIAnalysis } from '../../../utils/moduleAI';

interface OverviewTabProps {
  debugReport: DebugReport;
  aiAnalysis: AIAnalysis;
}

export default function OverviewTab({ debugReport, aiAnalysis }: OverviewTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-purple-600" />
            Score de qualité
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Global</span>
                <span className="text-sm font-medium">{debugReport.codeQuality.score.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all"
                  style={{ width: `${debugReport.codeQuality.score}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Maintenabilité</span>
                <span className="text-sm font-medium">{debugReport.codeQuality.maintainability.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${debugReport.codeQuality.maintainability}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Sécurité</span>
                <span className="text-sm font-medium">{debugReport.codeQuality.security.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{ width: `${debugReport.codeQuality.security}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Zap size={20} className="text-yellow-600" />
            Quick Wins
          </h3>
          <div className="space-y-2">
            {aiAnalysis.quickWins.slice(0, 3).map((suggestion) => (
              <div key={suggestion.id} className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">{suggestion.title}</div>
                  <div className="text-xs text-gray-600 mt-1">{suggestion.benefit}</div>
                </div>
              </div>
            ))}
            {aiAnalysis.quickWins.length === 0 && (
              <div className="text-sm text-gray-500 italic">Aucun quick win disponible</div>
            )}
          </div>
        </div>
      </div>

      {aiAnalysis.similarPatterns.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Code size={20} className="text-blue-600" />
            Patterns détectés
          </h3>
          <div className="flex flex-wrap gap-2">
            {aiAnalysis.similarPatterns.map((pattern, index) => (
              <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                {pattern}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Info size={20} className="text-gray-600" />
          Meilleures pratiques Odoo
        </h3>
        <ul className="space-y-2">
          {aiAnalysis.bestPractices.slice(0, 5).map((practice, index) => (
            <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
              <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
              <span>{practice}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
