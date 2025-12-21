import React from 'react';

interface CDCHeaderProps {
  currentStep: number;
  totalSteps: number;
  completionPercentage: number;
  onClose: () => void;
}

export default function CDCHeader({
  currentStep,
  totalSteps,
  completionPercentage,
  onClose
}: CDCHeaderProps) {
  return (
    <div className="p-6 border-b border-gray-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Générateur de Cahier des Charges
          </h2>
          <p className="text-gray-600 mt-1">Odoo Enterprise (v17 / v18 / v19)</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
        >
          ×
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Étape {currentStep} sur {totalSteps}</span>
            <span className="font-semibold text-blue-600">{completionPercentage}% complété</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
