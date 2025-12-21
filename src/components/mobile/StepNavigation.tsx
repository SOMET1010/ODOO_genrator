import React from 'react';

type Step = 'config' | 'features' | 'theme' | 'preview';

interface StepNavigationProps {
  currentStep: Step;
  onStepChange: (step: Step) => void;
  canAccessPreview: boolean;
}

const STEPS: Step[] = ['config', 'features', 'theme', 'preview'];

export default function StepNavigation({ currentStep, onStepChange, canAccessPreview }: StepNavigationProps) {
  return (
    <div className="flex border-b">
      {STEPS.map((step, idx) => (
        <button
          key={step}
          onClick={() => onStepChange(step)}
          disabled={step === 'preview' && !canAccessPreview}
          className={`flex-1 px-4 py-3 font-medium transition-colors ${
            currentStep === step
              ? 'bg-white border-b-2 border-purple-600 text-purple-600'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        >
          {idx + 1}. {step.charAt(0).toUpperCase() + step.slice(1)}
        </button>
      ))}
    </div>
  );
}
