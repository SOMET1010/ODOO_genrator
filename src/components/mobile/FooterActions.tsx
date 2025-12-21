import React from 'react';
import { Download, Smartphone } from 'lucide-react';

type Step = 'config' | 'features' | 'theme' | 'preview';

interface FooterActionsProps {
  currentStep: Step;
  generating: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onGenerate: () => void;
  onDownload: () => void;
}

const STEPS: Step[] = ['config', 'features', 'theme', 'preview'];

export default function FooterActions({
  currentStep,
  generating,
  onClose,
  onPrevious,
  onNext,
  onGenerate,
  onDownload
}: FooterActionsProps) {
  const showPreviousButton = currentStep !== 'config' && currentStep !== 'preview';
  const isPreviewStep = currentStep === 'preview';
  const isThemeStep = currentStep === 'theme';

  return (
    <div className="border-t px-6 py-4 bg-gray-50 flex justify-between gap-3">
      <button
        onClick={onClose}
        className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
      >
        Fermer
      </button>
      <div className="flex gap-3">
        {showPreviousButton && (
          <button
            onClick={onPrevious}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Précédent
          </button>
        )}
        {isPreviewStep ? (
          <button
            onClick={onDownload}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Télécharger l'App
          </button>
        ) : isThemeStep ? (
          <button
            onClick={onGenerate}
            disabled={generating}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {generating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Génération...
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4" />
                Générer l'App
              </>
            )}
          </button>
        ) : (
          <button
            onClick={onNext}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Suivant
          </button>
        )}
      </div>
    </div>
  );
}
