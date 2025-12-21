import React from 'react';
import { Search, Grid, List as ListIcon } from 'lucide-react';

export type ViewMode = 'grid' | 'list';
export type FilterMode = 'all' | 'favorites' | 'category';

interface LibraryFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterMode: FilterMode;
  onFilterModeChange: (mode: FilterMode) => void;
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
  categories: string[];
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export default function LibraryFilters({
  searchQuery,
  onSearchChange,
  filterMode,
  onFilterModeChange,
  selectedCategory,
  onCategoryChange,
  categories,
  viewMode,
  onViewModeChange
}: LibraryFiltersProps) {
  return (
    <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un module..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterMode}
            onChange={(e) => {
              const newMode = e.target.value as FilterMode;
              onFilterModeChange(newMode);
              if (newMode !== 'category') {
                onCategoryChange(null);
              }
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
          >
            <option value="all">Tous les modules</option>
            <option value="favorites">Favoris</option>
            <option value="category">Par catégorie</option>
          </select>

          {filterMode === 'category' && (
            <select
              value={selectedCategory || ''}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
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
              onClick={() => onViewModeChange('grid')}
              className={`p-2 ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`p-2 ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <ListIcon size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
