import React, { useState, useEffect } from 'react';
import { X, GitCompare, Plus, Minus, Edit3, AlertCircle } from 'lucide-react';
import { compareSpecs, VersionChange } from '../utils/versionDiff';
import { ProjectVersion, formatVersionNumber } from '../utils/versionManager';

interface VersionComparisonProps {
  version1: ProjectVersion;
  version2: ProjectVersion;
  onClose: () => void;
}

export default function VersionComparison({ version1, version2, onClose }: VersionComparisonProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [diff, setDiff] = useState<ReturnType<typeof compareSpecs> | null>(null);

  useEffect(() => {
    const comparison = compareSpecs(version1.spec, version2.spec);
    setDiff(comparison);
  }, [version1, version2]);

  if (!diff) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-700">Analyzing differences...</span>
          </div>
        </div>
      </div>
    );
  }

  const categories = [
    { id: 'all', label: 'All Changes', count: diff.changes.length },
    { id: 'model', label: 'Models', count: diff.changes.filter(c => c.category === 'model').length },
    { id: 'field', label: 'Fields', count: diff.changes.filter(c => c.category === 'field').length },
    { id: 'view', label: 'Views', count: diff.changes.filter(c => c.category === 'view').length },
    { id: 'security', label: 'Security', count: diff.changes.filter(c => c.category === 'security').length },
    { id: 'metadata', label: 'Metadata', count: diff.changes.filter(c => c.category === 'metadata').length },
  ];

  const filteredChanges = activeCategory === 'all'
    ? diff.changes
    : diff.changes.filter(c => c.category === activeCategory);

  const getChangeIcon = (type: string) => {
    switch (type) {
      case 'added':
        return <Plus size={16} className="text-green-600" />;
      case 'removed':
        return <Minus size={16} className="text-red-600" />;
      case 'modified':
        return <Edit3 size={16} className="text-orange-600" />;
      default:
        return null;
    }
  };

  const getChangeBgColor = (type: string) => {
    switch (type) {
      case 'added':
        return 'bg-green-50 border-green-200';
      case 'removed':
        return 'bg-red-50 border-red-200';
      case 'modified':
        return 'bg-orange-50 border-orange-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getChangeTextColor = (type: string) => {
    switch (type) {
      case 'added':
        return 'text-green-800';
      case 'removed':
        return 'text-red-800';
      case 'modified':
        return 'text-orange-800';
      default:
        return 'text-gray-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <GitCompare className="text-blue-600" size={24} />
              <h2 className="text-2xl font-bold text-gray-900">Version Comparison</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
            <div className="flex-1">
              <div className="text-sm text-gray-600 mb-1">From</div>
              <div className="font-bold text-lg text-gray-900">{formatVersionNumber(version1.version_number)}</div>
              <div className="text-sm text-gray-600">{version1.change_description}</div>
            </div>
            <div className="px-4">
              <div className="w-12 h-0.5 bg-gray-300"></div>
            </div>
            <div className="flex-1 text-right">
              <div className="text-sm text-gray-600 mb-1">To</div>
              <div className="font-bold text-lg text-gray-900">{formatVersionNumber(version2.version_number)}</div>
              <div className="text-sm text-gray-600">{version2.change_description}</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-3">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="text-sm text-blue-600 font-medium">Change Type</div>
              <div className="text-lg font-bold text-blue-900 capitalize">{diff.changeType}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <div className="text-sm text-purple-600 font-medium">Impact Score</div>
              <div className="text-lg font-bold text-purple-900">{diff.impactScore}/100</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-sm text-green-600 font-medium">Additions</div>
              <div className="text-lg font-bold text-green-900">
                {diff.summary.modelsAdded + diff.summary.fieldsAdded + diff.summary.viewsAdded}
              </div>
            </div>
            <div className="bg-red-50 rounded-lg p-3">
              <div className="text-sm text-red-600 font-medium">Removals</div>
              <div className="text-lg font-bold text-red-900">
                {diff.summary.modelsRemoved + diff.summary.fieldsRemoved + diff.summary.viewsRemoved}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-4 border-b border-gray-200 overflow-x-auto">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                activeCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.label}
              {category.count > 0 && (
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                  activeCategory === category.id
                    ? 'bg-blue-500'
                    : 'bg-gray-200'
                }`}>
                  {category.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredChanges.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">No changes in this category</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredChanges.map((change, index) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${getChangeBgColor(change.type)}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{getChangeIcon(change.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`font-semibold ${getChangeTextColor(change.type)} capitalize`}>
                          {change.type}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-white rounded-full text-gray-600">
                          {change.category}
                        </span>
                        <span className="text-xs text-gray-500 font-mono">{change.path}</span>
                      </div>
                      <p className="text-gray-700 mb-3">{change.description}</p>

                      {(change.oldValue || change.newValue) && (
                        <div className="grid grid-cols-2 gap-4">
                          {change.oldValue && (
                            <div>
                              <div className="text-xs font-medium text-gray-600 mb-2">Old Value</div>
                              <div className="bg-white rounded p-3 border border-gray-200">
                                <pre className="text-xs text-gray-800 overflow-x-auto">
                                  {typeof change.oldValue === 'object'
                                    ? JSON.stringify(change.oldValue, null, 2)
                                    : String(change.oldValue)}
                                </pre>
                              </div>
                            </div>
                          )}
                          {change.newValue && (
                            <div>
                              <div className="text-xs font-medium text-gray-600 mb-2">New Value</div>
                              <div className="bg-white rounded p-3 border border-gray-200">
                                <pre className="text-xs text-gray-800 overflow-x-auto">
                                  {typeof change.newValue === 'object'
                                    ? JSON.stringify(change.newValue, null, 2)
                                    : String(change.newValue)}
                                </pre>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <div className="text-gray-600">
              {diff.description}
            </div>
            <div className="text-gray-500">
              {filteredChanges.length} of {diff.changes.length} changes shown
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
