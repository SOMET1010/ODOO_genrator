import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Package,
  Star,
  Calendar,
  Database,
  FileCode,
  Eye,
  Trash2,
  Filter,
  Grid,
  List as ListIcon,
  Plus,
  Loader,
  AlertCircle
} from 'lucide-react';
import {
  getAllUserModules,
  getFavoriteModules,
  getModulesByCategory,
  searchModules,
  deleteModule,
  ImportedModule
} from '../utils/moduleLibrary';
import ModuleViewer from './ModuleViewer';

interface ModuleLibraryProps {
  onClose: () => void;
  onImportNew?: () => void;
  onEditModule?: (module: ImportedModule) => void;
}

type ViewMode = 'grid' | 'list';
type FilterMode = 'all' | 'favorites' | 'category';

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 flex flex-col items-center">
          <Loader size={48} className="animate-spin text-purple-600 mb-4" />
          <p className="text-gray-700">Chargement de votre bibliothèque...</p>
        </div>
      </div>
    );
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
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <Package size={32} />
            <div>
              <h1 className="text-2xl font-bold">Ma Bibliothèque de Modules</h1>
              <p className="text-purple-100 text-sm mt-1">
                {filteredModules.length} module{filteredModules.length > 1 ? 's' : ''} disponible{filteredModules.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onImportNew && (
              <button
                onClick={onImportNew}
                className="px-4 py-2 bg-white text-purple-600 hover:bg-purple-50 rounded-lg flex items-center gap-2 transition-colors font-medium"
              >
                <Plus size={18} />
                Importer un module
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-purple-800 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un module..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={filterMode}
                onChange={(e) => {
                  setFilterMode(e.target.value as FilterMode);
                  if (e.target.value !== 'category') {
                    setSelectedCategory(null);
                  }
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 bg-white"
              >
                <option value="all">Tous les modules</option>
                <option value="favorites">Favoris</option>
                <option value="category">Par catégorie</option>
              </select>

              {filterMode === 'category' && (
                <select
                  value={selectedCategory || ''}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 bg-white"
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}

              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${
                    viewMode === 'grid'
                      ? 'bg-purple-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Grid size={18} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${
                    viewMode === 'list'
                      ? 'bg-purple-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <ListIcon size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold text-red-900">Erreur</h3>
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            </div>
          )}

          {filteredModules.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Package size={64} className="text-gray-300 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {searchQuery
                  ? 'Aucun module trouvé'
                  : modules.length === 0
                  ? 'Aucun module importé'
                  : 'Aucun module dans cette catégorie'}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchQuery
                  ? 'Essayez avec d\'autres mots-clés'
                  : modules.length === 0
                  ? 'Importez votre premier module Odoo pour commencer'
                  : 'Sélectionnez une autre catégorie ou réinitialisez les filtres'}
              </p>
              {onImportNew && modules.length === 0 && (
                <button
                  onClick={onImportNew}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2 transition-colors font-medium"
                >
                  <Plus size={20} />
                  Importer mon premier module
                </button>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredModules.map((module) => (
                <div
                  key={module.id}
                  className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden group"
                >
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 relative">
                    {module.is_favorite && (
                      <Star
                        size={20}
                        className="absolute top-3 right-3 text-yellow-300"
                        fill="currentColor"
                      />
                    )}
                    <Package size={32} className="text-white mb-2" />
                    <h3 className="text-white font-bold text-lg truncate">
                      {module.name}
                    </h3>
                    <p className="text-purple-100 text-sm truncate">
                      {module.technical_name}
                    </p>
                  </div>

                  <div className="p-4">
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2 h-10">
                      {module.summary || 'Aucune description'}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        v{module.version}
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                        Odoo {module.odoo_version}
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
                        {module.category}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Database size={14} />
                          {module.model_count}
                        </span>
                        <span className="flex items-center gap-1">
                          <FileCode size={14} />
                          {module.file_count}
                        </span>
                      </div>
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {formatDate(module.created_at)}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewModule(module)}
                        className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2 transition-colors text-sm font-medium"
                      >
                        <Eye size={16} />
                        Visualiser
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(module.id)}
                        className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredModules.map((module) => (
                <div
                  key={module.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow flex items-center gap-4"
                >
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <Package size={24} className="text-white" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900 truncate">{module.name}</h3>
                      {module.is_favorite && (
                        <Star size={16} className="text-yellow-500" fill="currentColor" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 truncate">{module.summary}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span className="px-2 py-0.5 bg-gray-100 rounded">v{module.version}</span>
                      <span>Odoo {module.odoo_version}</span>
                      <span>{module.category}</span>
                      <span className="flex items-center gap-1">
                        <Database size={12} />
                        {module.model_count} modèles
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(module.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleViewModule(module)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2 transition-colors text-sm font-medium"
                    >
                      <Eye size={16} />
                      Visualiser
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(module.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer ce module ? Cette action est irréversible.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
