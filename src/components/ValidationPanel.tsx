import React, { useState, useEffect } from 'react';
import { Shield, AlertCircle, AlertTriangle, Info, CheckCircle, Wrench, X } from 'lucide-react';
import { ValidationResult, ValidationIssue, getScoreColor, getScoreLabel } from '../utils/moduleValidator';
import { autoFixModule, getFixSuggestions } from '../utils/moduleAutoFix';
import { GeneratedFile } from '../types/odoo';

interface ValidationPanelProps {
  files: GeneratedFile[];
  validationResult: ValidationResult;
  onFilesUpdated: (files: GeneratedFile[]) => void;
  onClose: () => void;
}

export default function ValidationPanel({
  files,
  validationResult,
  onFilesUpdated,
  onClose
}: ValidationPanelProps) {
  const [activeTab, setActiveTab] = useState<'errors' | 'warnings' | 'info'>('errors');
  const [expandedIssues, setExpandedIssues] = useState<Set<number>>(new Set());
  const [fixing, setFixing] = useState(false);

  useEffect(() => {
    if (validationResult.errors.length > 0) {
      setActiveTab('errors');
    } else if (validationResult.warnings.length > 0) {
      setActiveTab('warnings');
    } else {
      setActiveTab('info');
    }
  }, [validationResult]);

  const handleAutoFix = () => {
    setFixing(true);

    setTimeout(() => {
      const allIssues = [
        ...validationResult.errors,
        ...validationResult.warnings,
        ...validationResult.info
      ];

      const fixResult = autoFixModule([...files], allIssues);

      if (fixResult.fixed) {
        onFilesUpdated(files);
        alert(`✅ ${fixResult.message}`);
      } else {
        alert('No auto-fixable issues found');
      }

      setFixing(false);
    }, 500);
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

  const getCurrentIssues = (): ValidationIssue[] => {
    switch (activeTab) {
      case 'errors':
        return validationResult.errors;
      case 'warnings':
        return validationResult.warnings;
      case 'info':
        return validationResult.info;
      default:
        return [];
    }
  };

  const getIcon = (severity: 'error' | 'warning' | 'info') => {
    switch (severity) {
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'security':
        return 'bg-red-100 text-red-800';
      case 'python':
        return 'bg-blue-100 text-blue-800';
      case 'xml':
        return 'bg-green-100 text-green-800';
      case 'manifest':
        return 'bg-purple-100 text-purple-800';
      case 'structure':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const fixableCount = [...validationResult.errors, ...validationResult.warnings]
    .filter(i => i.autoFixable).length;

  const suggestions = getFixSuggestions([
    ...validationResult.errors,
    ...validationResult.warnings
  ]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-bold">Module Quality Validation</h2>
              <p className="text-sm text-blue-100">Odoo 19 EE Compliance Check</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 bg-gradient-to-r from-gray-50 to-blue-50 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className={`text-4xl font-bold ${getScoreColor(validationResult.score)}`}>
                  {validationResult.score}
                </div>
                <div className="text-sm text-gray-600 mt-1">{getScoreLabel(validationResult.score)}</div>
              </div>

              <div className="flex gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{validationResult.errors.length}</div>
                  <div className="text-xs text-gray-600">Errors</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{validationResult.warnings.length}</div>
                  <div className="text-xs text-gray-600">Warnings</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{validationResult.info.length}</div>
                  <div className="text-xs text-gray-600">Info</div>
                </div>
              </div>
            </div>

            {fixableCount > 0 && (
              <button
                onClick={handleAutoFix}
                disabled={fixing}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                <Wrench className="w-4 h-4" />
                {fixing ? 'Fixing...' : `Auto-Fix (${fixableCount})`}
              </button>
            )}
          </div>

          {validationResult.passed && (
            <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-lg flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Module passed all critical checks!</span>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="mt-4 p-3 bg-blue-100 border border-blue-300 rounded-lg">
              <div className="font-medium text-blue-900 mb-2">Suggestions:</div>
              <ul className="space-y-1">
                {suggestions.map((suggestion, idx) => (
                  <li key={idx} className="text-sm text-blue-800 flex items-start gap-2">
                    <span className="text-blue-600">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('errors')}
            className={`flex-1 px-4 py-3 font-medium transition-colors ${
              activeTab === 'errors'
                ? 'bg-white border-b-2 border-red-600 text-red-600'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            Errors ({validationResult.errors.length})
          </button>
          <button
            onClick={() => setActiveTab('warnings')}
            className={`flex-1 px-4 py-3 font-medium transition-colors ${
              activeTab === 'warnings'
                ? 'bg-white border-b-2 border-yellow-600 text-yellow-600'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            Warnings ({validationResult.warnings.length})
          </button>
          <button
            onClick={() => setActiveTab('info')}
            className={`flex-1 px-4 py-3 font-medium transition-colors ${
              activeTab === 'info'
                ? 'bg-white border-b-2 border-blue-600 text-blue-600'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            Info ({validationResult.info.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {getCurrentIssues().length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <p className="text-lg font-medium">No {activeTab} found</p>
              <p className="text-sm">This is great news!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {getCurrentIssues().map((issue, idx) => (
                <div
                  key={idx}
                  className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div
                    onClick={() => toggleIssue(idx)}
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      {getIcon(issue.severity)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${getCategoryColor(issue.category)}`}>
                            {issue.category}
                          </span>
                          {issue.autoFixable && (
                            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800 font-medium">
                              Auto-fixable
                            </span>
                          )}
                        </div>
                        <p className="text-gray-800 font-medium">{issue.message}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                          <span>📁 {issue.file}</span>
                          {issue.line && <span>Line {issue.line}</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  {expandedIssues.has(idx) && (
                    <div className="px-4 py-3 bg-gray-50 border-t">
                      <div className="text-sm text-gray-700">
                        <p className="font-medium mb-2">Details:</p>
                        <ul className="space-y-1 text-gray-600">
                          <li>• Severity: {issue.severity}</li>
                          <li>• Category: {issue.category}</li>
                          <li>• File: {issue.file}</li>
                          {issue.line && <li>• Line: {issue.line}</li>}
                          <li>• Can auto-fix: {issue.autoFixable ? 'Yes' : 'No'}</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t px-6 py-4 bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
          {!validationResult.passed && (
            <button
              onClick={handleAutoFix}
              disabled={fixing || fixableCount === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <Wrench className="w-4 h-4" />
              Apply Fixes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
