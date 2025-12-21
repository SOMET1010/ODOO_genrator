import React from 'react';
import { CheckCircle, Circle } from 'lucide-react';
import { CDCFormSection } from '../../types/cdc';

interface CDCSidebarProps {
  sections: CDCFormSection[];
  currentStep: number;
  onStepChange: (step: number) => void;
}

export default function CDCSidebar({ sections, currentStep, onStepChange }: CDCSidebarProps) {
  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 overflow-y-auto p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Navigation</h3>
      {sections.map((section) => (
        <button
          key={section.id}
          onClick={() => onStepChange(section.id)}
          className={`w-full text-left px-3 py-2 rounded-lg mb-1 text-sm transition-colors ${
            currentStep === section.id
              ? 'bg-blue-600 text-white'
              : 'hover:bg-gray-200 text-gray-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {currentStep === section.id ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <Circle className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="truncate">{section.title}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
