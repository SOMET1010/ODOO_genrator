import React from 'react';
import { Settings } from 'lucide-react';
import { MobileFramework } from '../../types/mobile';
import { OdooModelSpec } from '../../types/odoo';

interface ConfigStepProps {
  framework: MobileFramework;
  appName: string;
  packageName: string;
  odooUrl: string;
  odooDatabase: string;
  models: OdooModelSpec[];
  onFrameworkChange: (framework: MobileFramework) => void;
  onAppNameChange: (name: string) => void;
  onPackageNameChange: (name: string) => void;
  onOdooUrlChange: (url: string) => void;
  onOdooDatabaseChange: (database: string) => void;
}

export default function ConfigStep({
  framework,
  appName,
  packageName,
  odooUrl,
  odooDatabase,
  models,
  onFrameworkChange,
  onAppNameChange,
  onPackageNameChange,
  onOdooUrlChange,
  onOdooDatabaseChange
}: ConfigStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Framework Mobile
        </label>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onFrameworkChange('react-native')}
            className={`p-4 border-2 rounded-lg text-left transition-colors ${
              framework === 'react-native'
                ? 'border-purple-600 bg-purple-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="font-bold text-lg mb-1">React Native</div>
            <div className="text-sm text-gray-600">
              JavaScript/TypeScript + Expo
            </div>
          </button>
          <button
            onClick={() => onFrameworkChange('flutter')}
            className={`p-4 border-2 rounded-lg text-left transition-colors ${
              framework === 'flutter'
                ? 'border-purple-600 bg-purple-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="font-bold text-lg mb-1">Flutter</div>
            <div className="text-sm text-gray-600">
              Dart + Material Design
            </div>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nom de l'Application
        </label>
        <input
          type="text"
          value={appName}
          onChange={(e) => onAppNameChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          placeholder="Mon Application Mobile"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Package Name
        </label>
        <input
          type="text"
          value={packageName}
          onChange={(e) => onPackageNameChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          placeholder="com.example.myapp"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          URL Odoo
        </label>
        <input
          type="url"
          value={odooUrl}
          onChange={(e) => onOdooUrlChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          placeholder="https://your-odoo-instance.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Base de Données Odoo
        </label>
        <input
          type="text"
          value={odooDatabase}
          onChange={(e) => onOdooDatabaseChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          placeholder="your_database"
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Settings className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <div className="font-medium mb-1">Modèles inclus:</div>
            <ul className="list-disc list-inside space-y-1">
              {models.map(m => (
                <li key={m.name}>{m.description}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
