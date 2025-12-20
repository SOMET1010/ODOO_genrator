import React, { useState } from 'react';
import { OdooModuleSpec, OdooModel } from '../types/odoo';
import { ChevronRight, Plus, Edit, Trash2, LayoutGrid, List } from 'lucide-react';
import OdooListView from './OdooListView';
import OdooFormView from './OdooFormView';

interface OdooPreviewProps {
  spec: OdooModuleSpec;
}

type ViewMode = 'list' | 'form';

export default function OdooPreview({ spec }: OdooPreviewProps) {
  const [selectedModel, setSelectedModel] = useState<OdooModel | null>(
    spec.models.length > 0 ? spec.models[0] : null
  );
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedRecordId, setSelectedRecordId] = useState<number | null>(null);

  const handleCreateNew = () => {
    setSelectedRecordId(null);
    setViewMode('form');
  };

  const handleEditRecord = (id: number) => {
    setSelectedRecordId(id);
    setViewMode('form');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedRecordId(null);
  };

  return (
    <div className="h-full flex flex-col bg-gray-100">
      <div className="bg-[#714B67] text-white px-4 py-2 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-5 h-5" />
            <span className="font-semibold text-lg">Odoo</span>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <span className="hover:bg-[#875A7B] px-3 py-1 rounded cursor-pointer">
              {spec.name}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="hover:bg-[#875A7B] px-3 py-1 rounded cursor-pointer">
            Mon Compte
          </span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">
              {spec.name}
            </h3>
            <nav className="space-y-1">
              {spec.models.map((model) => (
                <button
                  key={model.tableName}
                  onClick={() => {
                    setSelectedModel(model);
                    setViewMode('list');
                    setSelectedRecordId(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded flex items-center justify-between group ${
                    selectedModel?.tableName === model.tableName
                      ? 'bg-gray-100 text-[#714B67] font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>{model.name}</span>
                  {selectedModel?.tableName === model.tableName && (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-white overflow-hidden">
          {selectedModel && (
            <>
              <div className="border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-semibold text-gray-900">
                    {viewMode === 'form' ? (
                      selectedRecordId ? `Modifier ${selectedModel.name}` : `Nouveau ${selectedModel.name}`
                    ) : (
                      selectedModel.name
                    )}
                  </h2>
                  {viewMode === 'list' && (
                    <button
                      onClick={handleCreateNew}
                      className="bg-[#714B67] hover:bg-[#875A7B] text-white px-4 py-2 rounded flex items-center gap-2 shadow-sm transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Nouveau
                    </button>
                  )}
                </div>

                {viewMode === 'list' && (
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Rechercher..."
                        className="border border-gray-300 rounded px-3 py-1.5 w-64 focus:outline-none focus:ring-2 focus:ring-[#714B67] focus:border-transparent"
                      />
                    </div>
                    <button className="text-gray-600 hover:text-gray-900 px-2 py-1">
                      Filtres
                    </button>
                    <button className="text-gray-600 hover:text-gray-900 px-2 py-1">
                      Grouper par
                    </button>
                    <button className="text-gray-600 hover:text-gray-900 px-2 py-1">
                      Favoris
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-auto">
                {viewMode === 'list' ? (
                  <OdooListView
                    model={selectedModel}
                    onEdit={handleEditRecord}
                  />
                ) : (
                  <OdooFormView
                    model={selectedModel}
                    recordId={selectedRecordId}
                    onCancel={handleBackToList}
                    onSave={handleBackToList}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
