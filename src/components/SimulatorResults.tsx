import React, { useState } from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Info, ChevronDown, ChevronRight, Wrench } from 'lucide-react';
import type { TestResult, OdooVersion, TestIssue } from '../types/simulator';
import {
  getCompatibilityLabel,
  getCompatibilityColor,
  groupIssuesByCategory,
  prioritizeIssues,
  getMigrationPath,
} from '../utils/compatibilityMatrix';
import { previewAutoFix } from '../utils/autoFixGenerator';

interface SimulatorResultsProps {
  result: TestResult;
  onApplyFix?: (issueIds: string[]) => void;
}

export default function SimulatorResults({ result, onApplyFix }: SimulatorResultsProps) {
  const [selectedVersion, setSelectedVersion] = useState<OdooVersion>(result.analysis.detectedVersion);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['deprecated', 'syntax']));
  const [selectedIssues, setSelectedIssues] = useState<Set<string>>(new Set());
  const [previewIssue, setPreviewIssue] = useState<TestIssue | null>(null);

  const selectedCompat = result.compatibility.find(c => c.version === selectedVersion);

  if (!selectedCompat) return null;

  const prioritizedIssues = prioritizeIssues(selectedCompat.issues);
  const groupedIssues = groupIssuesByCategory(prioritizedIssues);
  const migrationPath = getMigrationPath(result.analysis.detectedVersion, selectedVersion);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const toggleIssue = (issueId: string) => {
    const newSelected = new Set(selectedIssues);
    if (newSelected.has(issueId)) {
      newSelected.delete(issueId);
    } else {
      newSelected.add(issueId);
    }
    setSelectedIssues(newSelected);
  };

  const applySelectedFixes = () => {
    if (onApplyFix && selectedIssues.size > 0) {
      onApplyFix(Array.from(selectedIssues));
      setSelectedIssues(new Set());
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const getCategoryLabel = (category: string) => {
    return category.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{result.moduleName}</h2>
            <p className="text-gray-600">
              Detected Version: <span className="font-semibold">Odoo {result.analysis.detectedVersion}</span>
              <span className="ml-2 text-sm">
                (Confidence: {(result.analysis.confidence * 100).toFixed(0)}%)
              </span>
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Test Duration</div>
            <div className="text-lg font-semibold">{(result.duration / 1000).toFixed(2)}s</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-red-50 rounded-lg p-4">
            <div className="text-sm text-red-600 font-medium">Critical Issues</div>
            <div className="text-2xl font-bold text-red-700">{result.criticalIssues}</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="text-sm text-yellow-600 font-medium">Total Issues</div>
            <div className="text-2xl font-bold text-yellow-700">{result.totalIssues}</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-sm text-green-600 font-medium">Auto-Fixable</div>
            <div className="text-2xl font-bold text-green-700">{result.autoFixableIssues}</div>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Test Against Version
          </label>
          <div className="flex gap-2">
            {result.compatibility.map(compat => (
              <button
                key={compat.version}
                onClick={() => setSelectedVersion(compat.version)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedVersion === compat.version
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {compat.version}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="font-medium text-gray-900">
              Compatibility with Odoo {selectedVersion}
            </div>
            <div className={`font-bold ${getCompatibilityColor(selectedCompat.score)}`}>
              {(selectedCompat.score * 100).toFixed(0)}% - {getCompatibilityLabel(selectedCompat.score)}
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                selectedCompat.score >= 0.7 ? 'bg-green-500' :
                selectedCompat.score >= 0.5 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${selectedCompat.score * 100}%` }}
            />
          </div>
          {selectedVersion !== result.analysis.detectedVersion && (
            <div className="mt-3 text-sm text-gray-600">
              <span className="font-medium">Migration Path:</span> {migrationPath.join(' → ')}
            </div>
          )}
        </div>
      </div>

      {selectedCompat.issues.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Issues Found ({selectedCompat.issues.length})
            </h3>
            {result.autoFixableIssues > 0 && selectedIssues.size > 0 && (
              <button
                onClick={applySelectedFixes}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Wrench className="w-4 h-4" />
                Apply {selectedIssues.size} Fix{selectedIssues.size > 1 ? 'es' : ''}
              </button>
            )}
          </div>

          <div className="divide-y divide-gray-200">
            {Object.entries(groupedIssues).map(([category, issues]) => (
              <div key={category}>
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {expandedCategories.has(category) ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                    <span className="font-medium text-gray-900">{getCategoryLabel(category)}</span>
                    <span className="text-sm text-gray-500">({issues.length})</span>
                  </div>
                </button>

                {expandedCategories.has(category) && (
                  <div className="bg-gray-50 px-4 py-2 space-y-2">
                    {issues.map((issue: TestIssue) => (
                      <div
                        key={issue.id}
                        className="bg-white rounded-lg border border-gray-200 p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            {issue.autoFixAvailable && (
                              <input
                                type="checkbox"
                                checked={selectedIssues.has(issue.id)}
                                onChange={() => toggleIssue(issue.id)}
                                className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                              />
                            )}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {getSeverityIcon(issue.severity)}
                                <span className="font-medium text-gray-900">{issue.message}</span>
                              </div>
                              <div className="text-sm text-gray-600 mb-2">
                                <span className="font-medium">File:</span> {issue.file}
                                {issue.line && <span className="ml-2">Line {issue.line}</span>}
                              </div>
                              {issue.suggestion && (
                                <div className="text-sm text-blue-600 mb-2">
                                  <span className="font-medium">Suggestion:</span> {issue.suggestion}
                                </div>
                              )}
                              {issue.code && (
                                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                                  {issue.code}
                                </pre>
                              )}
                            </div>
                          </div>
                          {issue.autoFixAvailable && (
                            <button
                              onClick={() => setPreviewIssue(issue)}
                              className="ml-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                            >
                              Preview Fix
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedCompat.issues.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-green-900 mb-2">
            No Issues Found!
          </h3>
          <p className="text-green-700">
            Your module is fully compatible with Odoo {selectedVersion}
          </p>
        </div>
      )}

      {previewIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Auto-Fix Preview</h3>
            </div>
            <div className="p-6">
              <pre className="text-sm whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                {previewAutoFix(previewIssue)}
              </pre>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setPreviewIssue(null)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  toggleIssue(previewIssue.id);
                  setPreviewIssue(null);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Select for Fix
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
