import React, { useState, useEffect } from 'react';
import {
  Bug,
  AlertTriangle,
  Info,
  CheckCircle,
  TrendingUp,
  Zap,
  Shield,
  Target,
  Code,
  RefreshCw,
  Sparkles,
  ChevronRight,
  ChevronDown,
  X
} from 'lucide-react';
import { OdooModuleSpec } from '../types/odoo';
import { debugModule, DebugReport, DebugIssue } from '../utils/moduleDebugger';
import { analyzeModuleWithAI, AIAnalysis, AISuggestion, applyAISuggestion } from '../utils/moduleAI';

interface ModuleDebuggerProps {
  spec: OdooModuleSpec;
  files: Record<string, string>;
  onApplyFix?: (updatedSpec: OdooModuleSpec) => void;
}

type TabType = 'overview' | 'issues' | 'ai' | 'metrics' | 'quality';

export default function ModuleDebugger({ spec, files, onApplyFix }: ModuleDebuggerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [debugReport, setDebugReport] = useState<DebugReport | null>(null);
  const [aiAnalysis, setAIAnalysis] = useState<AIAnalysis | null>(null);
  const [expandedIssues, setExpandedIssues] = useState<Set<number>>(new Set());
  const [expandedSuggestions, setExpandedSuggestions] = useState<Set<string>>(new Set());
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    runAnalysis();
  }, [spec, files]);

  const runAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const report = debugModule(spec, files);
      setDebugReport(report);

      const analysis = analyzeModuleWithAI(spec, report);
      setAIAnalysis(analysis);

      setIsAnalyzing(false);
    }, 100);
  };

  const toggleIssue = (index: number) => {
    const newExpanded = new Set(expandedIssues);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedIssues(newExpanded);
  };

  const toggleSuggestion = (id: string) => {
    const newExpanded = new Set(expandedSuggestions);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSuggestions(newExpanded);
  };

  const applySuggestion = (suggestion: AISuggestion) => {
    if (!suggestion.autoApplicable || !onApplyFix) return;

    const updatedSpec = applyAISuggestion(spec, suggestion);
    onApplyFix(updatedSpec);
    runAnalysis();
  };

  const getHealthColor = (health: number) => {
    if (health >= 80) return 'text-green-600 bg-green-50';
    if (health >= 60) return 'text-yellow-600 bg-yellow-50';
    if (health >= 40) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getHealthBorderColor = (health: number) => {
    if (health >= 80) return 'border-green-200';
    if (health >= 60) return 'border-yellow-200';
    if (health >= 40) return 'border-orange-200';
    return 'border-red-200';
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="text-red-600" size={18} />;
      case 'error': return <X className="text-orange-600" size={18} />;
      case 'warning': return <AlertTriangle className="text-yellow-600" size={18} />;
      default: return <Info className="text-blue-600" size={18} />;
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="text-red-600" size={16} />;
      case 'medium': return <Info className="text-yellow-600" size={16} />;
      default: return <Info className="text-blue-600" size={16} />;
    }
  };

  if (!debugReport || !aiAnalysis) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-3 text-purple-600" size={48} />
          <p className="text-gray-600">Analyse du module en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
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
            onClick={runAnalysis}
            disabled={isAnalyzing}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={18} className={isAnalyzing ? 'animate-spin' : ''} />
            Réanalyser
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className={`p-4 rounded-lg border-2 ${getHealthBorderColor(debugReport.overallHealth)}`}>
            <div className={`text-3xl font-bold ${getHealthColor(debugReport.overallHealth).split(' ')[0]}`}>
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

      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex px-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-purple-600 text-purple-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Target size={18} />
            Vue d'ensemble
          </button>
          <button
            onClick={() => setActiveTab('issues')}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'issues'
                ? 'border-purple-600 text-purple-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Bug size={18} />
            Problèmes ({debugReport.criticalIssues.length + debugReport.errors.length + debugReport.warnings.length})
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'ai'
                ? 'border-purple-600 text-purple-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Sparkles size={18} />
            Suggestions IA ({aiAnalysis.suggestions.length})
          </button>
          <button
            onClick={() => setActiveTab('metrics')}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'metrics'
                ? 'border-purple-600 text-purple-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp size={18} />
            Métriques
          </button>
          <button
            onClick={() => setActiveTab('quality')}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'quality'
                ? 'border-purple-600 text-purple-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Shield size={18} />
            Qualité du code
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'overview' && (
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
        )}

        {activeTab === 'issues' && (
          <div className="space-y-4">
            {[...debugReport.criticalIssues, ...debugReport.errors, ...debugReport.warnings].map((issue, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleIssue(index)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {getSeverityIcon(issue.severity)}
                    <div className="text-left">
                      <div className="font-medium text-gray-900">{issue.title}</div>
                      {issue.location && (
                        <div className="text-xs text-gray-500 mt-1">{issue.location}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                      {issue.category}
                    </span>
                    {issue.autoFixable && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                        Auto-fix
                      </span>
                    )}
                    {expandedIssues.has(index) ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </div>
                </button>

                {expandedIssues.has(index) && (
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                    <p className="text-sm text-gray-700 mb-3">{issue.description}</p>
                    {issue.suggestion && (
                      <div className="mb-3">
                        <div className="text-xs font-medium text-gray-500 uppercase mb-1">Suggestion</div>
                        <p className="text-sm text-gray-700">{issue.suggestion}</p>
                      </div>
                    )}
                    {issue.autoFixable && issue.fixDescription && (
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase mb-1">Correction automatique</div>
                        <p className="text-sm text-gray-700">{issue.fixDescription}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {[...debugReport.criticalIssues, ...debugReport.errors, ...debugReport.warnings].length === 0 && (
              <div className="text-center py-12">
                <CheckCircle size={48} className="mx-auto mb-3 text-green-600" />
                <p className="text-gray-600">Aucun problème détecté !</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Sparkles size={32} className="text-purple-600 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Intelligence Artificielle</h3>
                  <p className="text-sm text-gray-700">
                    Notre IA a analysé votre module et identifié <strong>{aiAnalysis.suggestions.length} suggestions</strong> pour l'améliorer.
                    {aiAnalysis.quickWins.length > 0 && (
                      <> Dont <strong>{aiAnalysis.quickWins.length} quick wins</strong> facilement applicables.</>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {aiAnalysis.suggestions.map((suggestion) => (
                <div key={suggestion.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleSuggestion(suggestion.id)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {getPriorityIcon(suggestion.priority)}
                      <div className="text-left">
                        <div className="font-medium text-gray-900">{suggestion.title}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded">
                            {suggestion.category}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                            Impact: {suggestion.impact}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded">
                            Effort: {suggestion.effort}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {suggestion.autoApplicable && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                          Auto-applicable
                        </span>
                      )}
                      {expandedSuggestions.has(suggestion.id) ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                    </div>
                  </button>

                  {expandedSuggestions.has(suggestion.id) && (
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                      <div className="mb-3">
                        <div className="text-xs font-medium text-gray-500 uppercase mb-1">Description</div>
                        <p className="text-sm text-gray-700">{suggestion.description}</p>
                      </div>
                      <div className="mb-4">
                        <div className="text-xs font-medium text-gray-500 uppercase mb-1">Bénéfice</div>
                        <p className="text-sm text-green-700 font-medium">{suggestion.benefit}</p>
                      </div>
                      {suggestion.autoApplicable && onApplyFix && (
                        <button
                          onClick={() => applySuggestion(suggestion)}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                        >
                          <Zap size={16} />
                          Appliquer cette suggestion
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'metrics' && (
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
        )}

        {activeTab === 'quality' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Indicateurs de qualité</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Score global</span>
                    <span className="text-sm font-bold text-purple-600">{debugReport.codeQuality.score.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-purple-600 h-3 rounded-full transition-all"
                      style={{ width: `${debugReport.codeQuality.score}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Maintenabilité</span>
                    <span className="text-sm font-bold text-blue-600">{debugReport.codeQuality.maintainability.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${debugReport.codeQuality.maintainability}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Lisibilité</span>
                    <span className="text-sm font-bold text-indigo-600">{debugReport.codeQuality.readability.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-indigo-600 h-3 rounded-full transition-all"
                      style={{ width: `${debugReport.codeQuality.readability}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Documentation</span>
                    <span className="text-sm font-bold text-cyan-600">{debugReport.codeQuality.documentation.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-cyan-600 h-3 rounded-full transition-all"
                      style={{ width: `${debugReport.codeQuality.documentation}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Testabilité</span>
                    <span className="text-sm font-bold text-teal-600">{debugReport.codeQuality.testability.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-teal-600 h-3 rounded-full transition-all"
                      style={{ width: `${debugReport.codeQuality.testability}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Sécurité</span>
                    <span className="text-sm font-bold text-green-600">{debugReport.codeQuality.security.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-600 h-3 rounded-full transition-all"
                      style={{ width: `${debugReport.codeQuality.security}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
