import React from 'react';
import { ChevronLeft, ChevronRight, Save, Eye, Download } from 'lucide-react';

interface CDCFooterProps {
  currentStep: number;
  totalSteps: number;
  saving: boolean;
  saveMessage: string;
  onPrevious: () => void;
  onNext: () => void;
  onSave: () => void;
  onPreview: () => void;
  onExport: () => void;
}

export default function CDCFooter({
  currentStep,
  totalSteps,
  saving,
  saveMessage,
  onPrevious,
  onNext,
  onSave,
  onPreview,
  onExport
}: CDCFooterProps) {
  return (
    <div className="p-6 border-t border-gray-200 bg-gray-50">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <button
            onClick={onPrevious}
            disabled={currentStep === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Précédent
          </button>
          <button
            onClick={onNext}
            disabled={currentStep === totalSteps}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            Suivant
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2">
          {saveMessage && (
            <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">
              {saveMessage}
            </span>
          )}
          <button
            onClick={onSave}
            disabled={saving}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
          <button
            onClick={onPreview}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Aperçu
          </button>
          <button
            onClick={onExport}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exporter
          </button>
        </div>
      </div>
    </div>
  );
}
