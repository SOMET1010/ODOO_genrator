import React from 'react';
import { Bug, RefreshCw } from 'lucide-react';
import { DebugReport } from '../../utils/debugger';
import { AIAnalysis } from '../../utils/moduleAI';

interface DebuggerHeaderProps {
  debugReport: DebugReport;
  aiAnalysis: AIAnalysis;
  isAnalyzing: boolean;
  onReanalyze: () => void;
}

export default function DebuggerHeader({
  debugReport,
  aiAnalysis,
  isAnalyzing,
  onReanalyze
}: DebuggerHeaderProps) {
  const getHealthBorderColor = (health: number) => {
    if (health >= 80) return 'border-green-200';
    if (health >= 60) return 'border-yellow-200';
    if (health >= 40) return 'border-orange-200';
    return 'border-red-200';
  };

  const getHealthColor = (health: number) => {
    if (health >= 80) return 'text-green-600';
    if (health >= 60) return 'text-yellow-600';
    if (health >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Bug size={24} className="text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Débogueur & Améliorateur IA</h2>
            <p className="text-sm text-gray-600">Analyse complète et suggestions d'amélioration</p>
          </div>
        </div>
        <button
          onClick={onReanalyze}
          disabled={isAnalyzing}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw size={18} className={isAnalyzing ? 'animate-spin' : ''} />
          Réanalyser
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className={`p-4 rounded-lg border-2 ${getHealthBorderColor(debugReport.overallHealth)}`}>
          <div className={`text-3xl font-bold ${getHealthColor(debugReport.overallHealth)}`}>
            {debugReport.overallHealth.toFixed(0)}%
          </div>
          <div className="text-sm text-gray-600 mt-1">Santé globale</div>
        </div>

        <div className="p-4 bg-red-50 rounded-lg border-2 border-red-200">
          <div className="text-3xl font-bold text-red-600">
            {debugReport.criticalIssues.length + debugReport.errors.length}
          </div>
          <div className="text-sm text-gray-600 mt-1">Problèmes critiques</div>
        </div>

        <div className="p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
          <div className="text-3xl font-bold text-yellow-600">
            {debugReport.warnings.length}
          </div>
          <div className="text-sm text-gray-600 mt-1">Avertissements</div>
        </div>

        <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
          <div className="text-3xl font-bold text-green-600">
            {aiAnalysis.quickWins.length}
          </div>
          <div className="text-sm text-gray-600 mt-1">Quick Wins IA</div>
        </div>
      </div>
    </div>
  );
}
