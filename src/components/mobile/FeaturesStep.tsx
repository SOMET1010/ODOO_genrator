import React from 'react';
import { MobileFeature } from '../../types/mobile';

interface FeaturesStepProps {
  features: MobileFeature[];
  onToggleFeature: (featureId: string) => void;
}

export default function FeaturesStep({ features, onToggleFeature }: FeaturesStepProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 mb-4">
        Fonctionnalités de l'Application
      </h3>
      {features.map(feature => (
        <div
          key={feature.id}
          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div>
            <div className="font-medium text-gray-900">{feature.name}</div>
          </div>
          <button
            onClick={() => onToggleFeature(feature.id)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              feature.enabled ? 'bg-purple-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                feature.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      ))}
    </div>
  );
}
