import React from 'react';
import { AlertTriangle, Info, X, ChevronRight, ChevronDown } from 'lucide-react';
import { DebugIssue } from '../../utils/debugger';

interface IssueCardProps {
  issue: DebugIssue;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function IssueCard({ issue, isExpanded, onToggle }: IssueCardProps) {
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="text-red-600" size={18} />;
      case 'error': return <X className="text-orange-600" size={18} />;
      case 'warning': return <AlertTriangle className="text-yellow-600" size={18} />;
      default: return <Info className="text-blue-600" size={18} />;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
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
          {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </div>
      </button>

      {isExpanded && (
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
  );
}
