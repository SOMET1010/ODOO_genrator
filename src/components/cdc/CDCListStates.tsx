import React from 'react';
import { FileText, Plus } from 'lucide-react';

export function LoadingState() {
  return (
    <div className="text-center py-12">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p className="text-gray-600 mt-4">Chargement...</p>
    </div>
  );
}

export function NotAuthenticatedState() {
  return (
    <div className="text-center py-12">
      <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-600 mb-4">Connectez-vous pour accéder à vos cahiers des charges</p>
    </div>
  );
}

interface EmptyStateProps {
  onNewCDC: () => void;
}

export function EmptyState({ onNewCDC }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-600 mb-4">Aucun cahier des charges pour le moment</p>
      <button
        onClick={onNewCDC}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center gap-2"
      >
        <Plus className="w-5 h-5" />
        Créer mon premier CDC
      </button>
    </div>
  );
}
