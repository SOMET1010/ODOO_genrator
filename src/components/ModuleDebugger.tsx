import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { OdooModuleSpec } from '../types/odoo';
import { debugModule, DebugReport } from '../utils/debugger';
import { analyzeModuleWithAI, AIAnalysis, AISuggestion, applyAISuggestion } from '../utils/moduleAI';
import DebuggerHeader from './debugger/DebuggerHeader';
import DebuggerTabs, { DebuggerTabType } from './debugger/DebuggerTabs';
import OverviewTab from './debugger/tabs/OverviewTab';
import IssuesTab from './debugger/tabs/IssuesTab';
import AITab from './debugger/tabs/AITab';
import MetricsTab from './debugger/tabs/MetricsTab';
import QualityTab from './debugger/tabs/QualityTab';

interface ModuleDebuggerProps {
  spec: OdooModuleSpec;
  files: Record<string, string>;
  onApplyFix?: (updatedSpec: OdooModuleSpec) => void;
}

export default function ModuleDebugger({ spec, files, onApplyFix }: ModuleDebuggerProps) {
  const [activeTab, setActiveTab] = useState<DebuggerTabType>('overview');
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

  const issuesCount = debugReport.criticalIssues.length + debugReport.errors.length + debugReport.warnings.length;

  return (
    <div className="h-full flex flex-col">
      <DebuggerHeader
        debugReport={debugReport}
        aiAnalysis={aiAnalysis}
        isAnalyzing={isAnalyzing}
        onReanalyze={runAnalysis}
      />

      <DebuggerTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        issuesCount={issuesCount}
        suggestionsCount={aiAnalysis.suggestions.length}
      />

      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'overview' && (
          <OverviewTab debugReport={debugReport} aiAnalysis={aiAnalysis} />
        )}

        {activeTab === 'issues' && (
          <IssuesTab
            debugReport={debugReport}
            expandedIssues={expandedIssues}
            onToggleIssue={toggleIssue}
          />
        )}

        {activeTab === 'ai' && (
          <AITab
            aiAnalysis={aiAnalysis}
            expandedSuggestions={expandedSuggestions}
            onToggleSuggestion={toggleSuggestion}
            onApplySuggestion={applySuggestion}
          />
        )}

        {activeTab === 'metrics' && (
          <MetricsTab debugReport={debugReport} />
        )}

        {activeTab === 'quality' && (
          <QualityTab debugReport={debugReport} />
        )}
      </div>
    </div>
  );
}
