import React, { useState, useEffect } from 'react';
import {
  getAllUserModules,
  getFavoriteModules,
  getModulesByCategory,
  searchModules,
  deleteModule,
  ImportedModule
} from '../utils/moduleLibrary';
import ModuleViewer from './ModuleViewer';
import LibraryHeader from './library/LibraryHeader';
import LibraryFilters, { ViewMode, FilterMode } from './library/LibraryFilters';
import ModuleCard from './library/ModuleCard';
import ModuleListItem from './library/ModuleListItem';
import DeleteConfirmModal from './library/DeleteConfirmModal';
import { LoadingState, ErrorState, EmptyState } from './library/LibraryStates';

interface ModuleLibraryProps {
  onClose: () => void;
  onImportNew?: () => void;
  onEditModule?: (module: ImportedModule) => void;
}

export default function ModuleLibrary({
  onClose,
  onImportNew,
  onEditModule
}: ModuleLibraryProps) {
  const [modules, setModules] = useState<ImportedModule[]>([]);
  const [filteredModules, setFilteredModules] = useState<ImportedModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedModule, setSelectedModule] = useState<ImportedModule | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    loadModules();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [modules, searchQuery, filterMode, selectedCategory]);

  const loadModules = async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await getAllUserModules();

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setModules(data || []);
    }

    setLoading(false);
  };

  const applyFilters = async () => {
    let filtered = [...modules];

    if (searchQuery) {
      const { data } = await searchModules(searchQuery);
      filtered = data || [];
    } else if (filterMode === 'favorites') {
      const { data } = await getFavoriteModules();
      filtered = data || [];
    } else if (filterMode === 'category' && selectedCategory) {
      const { data } = await getModulesByCategory(selectedCategory);
      filtered = data || [];
    }

    setFilteredModules(filtered);
  };

  const handleDelete = async (moduleId: string) => {
    const { error: deleteError } = await deleteModule(moduleId);

    if (deleteError) {
      alert('Erreur lors de la suppression du module');
    } else {
      setModules(modules.filter((m) => m.id !== moduleId));
      setShowDeleteConfirm(null);
    }
  };

  const handleViewModule = (module: ImportedModule) => {
    setSelectedModule(module);
  };

  const categories = Array.from(new Set(modules.map((m) => m.category)));

  if (loading) {
    return <LoadingState />;
  }

  if (selectedModule) {
    return (
      <ModuleViewer
        module={selectedModule}
        onClose={() => setSelectedModule(null)}
        onEdit={onEditModule}
        onModuleUpdated={loadModules}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-7xl max-h-[95vh] flex flex-col overflow-hidden">
        <LibraryHeader
          moduleCount={filteredModules.length}
          onClose={onClose}
          onImportNew={onImportNew}
        />

        <LibraryFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterMode={filterMode}
          onFilterModeChange={setFilterMode}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          categories={categories}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        <div className="flex-1 overflow-auto p-6">
          {error && <ErrorState message={error} />}

          {filteredModules.length === 0 ? (
            <EmptyState
              searchQuery={searchQuery}
              hasModules={modules.length > 0}
              onImportNew={onImportNew}
            />
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredModules.map((module) => (
                <ModuleCard
                  key={module.id}
                  module={module}
                  onView={() => handleViewModule(module)}
                  onDelete={() => setShowDeleteConfirm(module.id)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredModules.map((module) => (
                <ModuleListItem
                  key={module.id}
                  module={module}
                  onView={() => handleViewModule(module)}
                  onDelete={() => setShowDeleteConfirm(module.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showDeleteConfirm && (
        <DeleteConfirmModal
          onConfirm={() => handleDelete(showDeleteConfirm)}
          onCancel={() => setShowDeleteConfirm(null)}
        />
      )}
    </div>
  );
}
