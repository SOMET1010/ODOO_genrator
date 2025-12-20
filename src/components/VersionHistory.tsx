import React, { useState, useEffect } from 'react';
import { X, Clock, GitBranch, Tag, StickyNote, RotateCcw, GitCompare, AlertTriangle, Check } from 'lucide-react';
import {
  getVersionHistory,
  restoreVersion,
  addVersionTag,
  updateVersionNotes,
  formatVersionNumber,
  formatRelativeTime,
  getVersionBadgeColor,
  getImpactScoreColor,
  ProjectVersion,
} from '../utils/versionManager';

interface VersionHistoryProps {
  projectId: string;
  currentSpec: any;
  onClose: () => void;
  onRestore: (spec: any, customFiles: Record<string, string>) => void;
  onCompare: (version1: ProjectVersion, version2: ProjectVersion) => void;
}

export default function VersionHistory({
  projectId,
  currentSpec,
  onClose,
  onRestore,
  onCompare,
}: VersionHistoryProps) {
  const [versions, setVersions] = useState<ProjectVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [notesText, setNotesText] = useState('');
  const [addingTag, setAddingTag] = useState<string | null>(null);
  const [tagText, setTagText] = useState('');

  useEffect(() => {
    loadVersions();
  }, [projectId]);

  const loadVersions = async () => {
    setLoading(true);
    const history = await getVersionHistory(projectId);
    setVersions(history);
    setLoading(false);
  };

  const handleRestore = async (version: ProjectVersion) => {
    if (!confirm(`Are you sure you want to restore to version ${version.version_number}? This will create a new version with the restored content.`)) {
      return;
    }

    const success = await restoreVersion(projectId, version.id);
    if (success) {
      onRestore(version.spec, version.custom_files);
      await loadVersions();
      alert('Version restored successfully!');
    } else {
      alert('Failed to restore version');
    }
  };

  const handleVersionSelect = (versionId: string) => {
    if (selectedVersions.includes(versionId)) {
      setSelectedVersions(selectedVersions.filter(id => id !== versionId));
    } else if (selectedVersions.length < 2) {
      setSelectedVersions([...selectedVersions, versionId]);
    } else {
      setSelectedVersions([selectedVersions[1], versionId]);
    }
  };

  const handleCompare = () => {
    if (selectedVersions.length === 2) {
      const v1 = versions.find(v => v.id === selectedVersions[0]);
      const v2 = versions.find(v => v.id === selectedVersions[1]);
      if (v1 && v2) {
        onCompare(v1, v2);
      }
    }
  };

  const handleSaveNotes = async (versionId: string) => {
    const success = await updateVersionNotes(versionId, notesText);
    if (success) {
      await loadVersions();
      setEditingNotes(null);
      setNotesText('');
    }
  };

  const handleAddTag = async (versionId: string) => {
    if (tagText.trim()) {
      const success = await addVersionTag(versionId, tagText.trim());
      if (success) {
        await loadVersions();
        setAddingTag(null);
        setTagText('');
      }
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-700">Loading version history...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GitBranch className="text-blue-600" size={24} />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Version History</h2>
              <p className="text-sm text-gray-600">{versions.length} versions available</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {selectedVersions.length === 2 && (
              <button
                onClick={handleCompare}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <GitCompare size={18} />
                Compare Versions
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {versions.length === 0 ? (
            <div className="text-center py-12">
              <GitBranch size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">No version history available yet</p>
              <p className="text-sm text-gray-500 mt-2">Versions will be created automatically when you save changes</p>
            </div>
          ) : (
            <div className="space-y-4">
              {versions.map((version, index) => (
                <div
                  key={version.id}
                  className={`border rounded-lg p-6 transition-all ${
                    selectedVersions.includes(version.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${index === 0 ? 'ring-2 ring-green-500' : ''}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedVersions.includes(version.id)}
                        onChange={() => handleVersionSelect(version.id)}
                        className="w-5 h-5 text-blue-600 rounded"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-bold text-gray-900">
                            {formatVersionNumber(version.version_number)}
                          </h3>
                          {index === 0 && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full flex items-center gap-1">
                              <Check size={12} />
                              Current
                            </span>
                          )}
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getVersionBadgeColor(version.change_type)}`}>
                            {version.change_type}
                          </span>
                          {!version.is_automatic && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                              Manual
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                          <Clock size={14} />
                          <span>{formatRelativeTime(version.created_at)}</span>
                          <span className="mx-2">•</span>
                          <span className={`font-medium ${getImpactScoreColor(version.impact_score)}`}>
                            Impact: {version.impact_score}/100
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRestore(version)}
                      disabled={index === 0}
                      className="px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <RotateCcw size={16} />
                      Restore
                    </button>
                  </div>

                  <p className="text-gray-700 mb-4">{version.change_description}</p>

                  <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="text-gray-600">Models</div>
                      <div className="font-semibold text-gray-900">
                        <span className="text-green-600">+{version.change_summary.modelsAdded}</span>
                        {' / '}
                        <span className="text-red-600">-{version.change_summary.modelsRemoved}</span>
                        {' / '}
                        <span className="text-orange-600">~{version.change_summary.modelsModified}</span>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="text-gray-600">Fields</div>
                      <div className="font-semibold text-gray-900">
                        <span className="text-green-600">+{version.change_summary.fieldsAdded}</span>
                        {' / '}
                        <span className="text-red-600">-{version.change_summary.fieldsRemoved}</span>
                        {' / '}
                        <span className="text-orange-600">~{version.change_summary.fieldsModified}</span>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="text-gray-600">Views</div>
                      <div className="font-semibold text-gray-900">
                        <span className="text-green-600">+{version.change_summary.viewsAdded}</span>
                        {' / '}
                        <span className="text-red-600">-{version.change_summary.viewsRemoved}</span>
                        {' / '}
                        <span className="text-orange-600">~{version.change_summary.viewsModified}</span>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="text-gray-600">Security</div>
                      <div className="font-semibold text-gray-900">
                        {version.change_summary.securityChanges > 0 ? (
                          <span className="text-orange-600">Modified</span>
                        ) : (
                          <span className="text-gray-500">No changes</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap mb-3">
                    {version.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full flex items-center gap-1">
                        <Tag size={12} />
                        {tag}
                      </span>
                    ))}
                    {addingTag === version.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tagText}
                          onChange={(e) => setTagText(e.target.value)}
                          placeholder="Tag name..."
                          className="px-2 py-1 text-xs border border-gray-300 rounded"
                          onKeyPress={(e) => e.key === 'Enter' && handleAddTag(version.id)}
                        />
                        <button
                          onClick={() => handleAddTag(version.id)}
                          className="text-xs text-blue-600 hover:text-blue-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => { setAddingTag(null); setTagText(''); }}
                          className="text-xs text-gray-600 hover:text-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddingTag(version.id)}
                        className="px-2 py-1 text-xs text-gray-600 hover:text-gray-700 border border-dashed border-gray-300 rounded"
                      >
                        + Add Tag
                      </button>
                    )}
                  </div>

                  {version.notes && editingNotes !== version.id && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 flex items-start gap-2">
                      <StickyNote size={16} className="text-yellow-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-700">{version.notes}</p>
                        <button
                          onClick={() => {
                            setEditingNotes(version.id);
                            setNotesText(version.notes);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-700 mt-1"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  )}

                  {editingNotes === version.id && (
                    <div className="border border-gray-300 rounded p-3">
                      <textarea
                        value={notesText}
                        onChange={(e) => setNotesText(e.target.value)}
                        placeholder="Add notes about this version..."
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm resize-none"
                        rows={3}
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleSaveNotes(version.id)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Save Notes
                        </button>
                        <button
                          onClick={() => { setEditingNotes(null); setNotesText(''); }}
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {!version.notes && editingNotes !== version.id && (
                    <button
                      onClick={() => {
                        setEditingNotes(version.id);
                        setNotesText('');
                      }}
                      className="text-sm text-gray-600 hover:text-gray-700 flex items-center gap-1"
                    >
                      <StickyNote size={14} />
                      Add notes
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedVersions.length > 0 && (
          <div className="p-4 bg-blue-50 border-t border-blue-200">
            <p className="text-sm text-blue-800">
              {selectedVersions.length} version{selectedVersions.length > 1 ? 's' : ''} selected
              {selectedVersions.length === 2 && ' - Click "Compare Versions" to see differences'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
