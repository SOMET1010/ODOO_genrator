import React from 'react';
import { Loader, AlertCircle, Package, Plus } from 'lucide-react';

export function LoadingState() {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-8 flex flex-col items-center">
        <Loader size={48} className="animate-spin text-blue-600 mb-4" />
        <p className="text-gray-700">Chargement de votre bibliothèque...</p>
      </div>
    </div>
  );
}

interface ErrorStateProps {
  message: string;
}

export function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
      <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
      <div>
        <h3 className="font-semibold text-red-900">Erreur</h3>
        <p className="text-red-800 text-sm">{message}</p>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  hasModules: boolean;
  onImportNew?: () => void;
}

export function EmptyState({ searchQuery, hasModules, onImportNew }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <Package size={64} className="text-gray-300 mb-4" />
      <h3 className="text-xl font-bold text-gray-900 mb-2">
        {searchQuery
          ? 'Aucun module trouvé'
          : !hasModules
          ? 'Aucun module importé'
          : 'Aucun module dans cette catégorie'}
      </h3>
      <p className="text-gray-600 mb-6">
        {searchQuery
          ? "Essayez avec d'autres mots-clés"
          : !hasModules
          ? 'Importez votre premier module Odoo pour commencer'
          : 'Sélectionnez une autre catégorie ou réinitialisez les filtres'}
      </p>
      {onImportNew && !hasModules && (
        <button
          onClick={onImportNew}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors font-medium"
        >
          <Plus size={20} />
          Importer mon premier module
        </button>
      )}
    </div>
  );
}
