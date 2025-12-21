import React from 'react';
import { AlertTriangle, Info, ChevronRight, ChevronDown, Zap } from 'lucide-react';
import { AISuggestion } from '../../utils/moduleAI';

interface SuggestionCardProps {
  suggestion: AISuggestion;
  isExpanded: boolean;
  onToggle: () => void;
  onApply?: () => void;
}

export default function SuggestionCard({
  suggestion,
  isExpanded,
  onToggle,
  onApply
}: SuggestionCardProps) {
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="text-red-600" size={16} />;
      case 'medium': return <Info className="text-yellow-600" size={16} />;
      default: return <Info className="text-blue-600" size={16} />;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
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
          {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </div>
      </button>

      {isExpanded && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="mb-3">
            <div className="text-xs font-medium text-gray-500 uppercase mb-1">Description</div>
            <p className="text-sm text-gray-700">{suggestion.description}</p>
          </div>
          <div className="mb-4">
            <div className="text-xs font-medium text-gray-500 uppercase mb-1">Bénéfice</div>
            <p className="text-sm text-green-700 font-medium">{suggestion.benefit}</p>
          </div>
          {suggestion.autoApplicable && onApply && (
            <button
              onClick={onApply}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
            >
              <Zap size={16} />
              Appliquer cette suggestion
            </button>
          )}
        </div>
      )}
    </div>
  );
}
