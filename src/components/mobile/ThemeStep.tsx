import React from 'react';
import { MobileTheme } from '../../types/mobile';

interface ThemeStepProps {
  theme: MobileTheme;
  onThemeChange: (theme: MobileTheme) => void;
}

export default function ThemeStep({ theme, onThemeChange }: ThemeStepProps) {
  const handleColorChange = (key: keyof MobileTheme, value: string) => {
    onThemeChange({ ...theme, [key]: value });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">
        Thème de l'Application
      </h3>

      {Object.entries(theme).map(([key, value]) => (
        <div key={key}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={value}
              onChange={(e) => handleColorChange(key as keyof MobileTheme, e.target.value)}
              className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
            />
            <input
              type="text"
              value={value}
              onChange={(e) => handleColorChange(key as keyof MobileTheme, e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent font-mono"
            />
          </div>
        </div>
      ))}

      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6 mt-6">
        <div className="text-sm font-medium text-purple-900 mb-3">Aperçu du Thème</div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 rounded" style={{ backgroundColor: theme.primaryColor }} />
            <span className="text-sm text-gray-700">Couleur Principale</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 rounded" style={{ backgroundColor: theme.secondaryColor }} />
            <span className="text-sm text-gray-700">Couleur Secondaire</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 rounded" style={{ backgroundColor: theme.accentColor }} />
            <span className="text-sm text-gray-700">Couleur d'Accent</span>
          </div>
        </div>
      </div>
    </div>
  );
}
