import React from 'react';
import { Sparkles } from 'lucide-react';
import { AIAnalysis, AISuggestion } from '../../../utils/moduleAI';
import SuggestionCard from '../SuggestionCard';

interface AITabProps {
  aiAnalysis: AIAnalysis;
  expandedSuggestions: Set<string>;
  onToggleSuggestion: (id: string) => void;
  onApplySuggestion: (suggestion: AISuggestion) => void;
}

export default function AITab({
  aiAnalysis,
  expandedSuggestions,
  onToggleSuggestion,
  onApplySuggestion
}: AITabProps) {
  return (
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
          <SuggestionCard
            key={suggestion.id}
            suggestion={suggestion}
            isExpanded={expandedSuggestions.has(suggestion.id)}
            onToggle={() => onToggleSuggestion(suggestion.id)}
            onApply={() => onApplySuggestion(suggestion)}
          />
        ))}
      </div>
    </div>
  );
}
