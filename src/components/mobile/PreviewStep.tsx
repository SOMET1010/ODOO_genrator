import React from 'react';
import { Check } from 'lucide-react';
import { MobileFramework, MobileFile } from '../../types/mobile';

interface PreviewStepProps {
  files: MobileFile[];
  framework: MobileFramework;
}

export default function PreviewStep({ files, framework }: PreviewStepProps) {
  return (
    <div className="space-y-4">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
        <Check className="w-5 h-5 text-green-600 mt-0.5" />
        <div>
          <div className="font-medium text-green-900">Application générée avec succès!</div>
          <div className="text-sm text-green-700 mt-1">
            {files.length} fichiers créés pour votre application {framework === 'react-native' ? 'React Native' : 'Flutter'}
          </div>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
          <div className="font-medium text-gray-900">Fichiers Générés</div>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {files.map((file, idx) => (
            <div
              key={idx}
              className="px-4 py-2 border-b border-gray-100 hover:bg-gray-50 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span className="text-gray-600">📄</span>
                <span className="text-sm font-mono text-gray-700">{file.path}</span>
              </div>
              <span className="text-xs text-gray-500">{file.type}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="font-medium text-blue-900 mb-2">Prochaines Étapes:</div>
        <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
          <li>Téléchargez l'application mobile</li>
          <li>Installez {framework === 'react-native' ? 'Node.js et Expo CLI' : 'Flutter SDK'}</li>
          <li>Exécutez {framework === 'react-native' ? 'npm install' : 'flutter pub get'}</li>
          <li>Lancez l'app: {framework === 'react-native' ? 'npm start' : 'flutter run'}</li>
          <li>Connectez-vous avec vos identifiants Odoo</li>
        </ol>
      </div>
    </div>
  );
}
