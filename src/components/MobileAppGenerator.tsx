import React, { useState } from 'react';
import { Smartphone, Download, X, Check, Settings } from 'lucide-react';
import { OdooModuleSpec } from '../types/odoo';
import { MobileAppSpec, MobileFramework, DEFAULT_MOBILE_FEATURES, DEFAULT_MOBILE_THEME, MobileFile } from '../types/mobile';
import { generateMobileApp } from '../utils/mobileGenerators';
import JSZip from 'jszip';

interface MobileAppGeneratorProps {
  moduleSpec: OdooModuleSpec;
  onClose: () => void;
}

export default function MobileAppGenerator({ moduleSpec, onClose }: MobileAppGeneratorProps) {
  const [step, setStep] = useState<'config' | 'features' | 'theme' | 'preview'>('config');
  const [framework, setFramework] = useState<MobileFramework>('react-native');
  const [appName, setAppName] = useState(moduleSpec.name + ' Mobile');
  const [packageName, setPackageName] = useState(`com.${moduleSpec.name.toLowerCase().replace(/\s+/g, '')}`);
  const [odooUrl, setOdooUrl] = useState('https://your-odoo-instance.com');
  const [odooDatabase, setOdooDatabase] = useState('your_database');
  const [features, setFeatures] = useState(DEFAULT_MOBILE_FEATURES);
  const [theme, setTheme] = useState(DEFAULT_MOBILE_THEME);
  const [generating, setGenerating] = useState(false);
  const [generatedFiles, setGeneratedFiles] = useState<MobileFile[]>([]);

  const toggleFeature = (featureId: string) => {
    setFeatures(features.map(f =>
      f.id === featureId ? { ...f, enabled: !f.enabled } : f
    ));
  };

  const handleGenerate = async () => {
    setGenerating(true);

    const spec: MobileAppSpec = {
      name: appName,
      packageName,
      framework,
      odooUrl,
      odooDatabase,
      models: moduleSpec.models,
      screens: [],
      features: features.filter(f => f.enabled),
      theme
    };

    const files = generateMobileApp(spec);
    setGeneratedFiles(files);
    setGenerating(false);
    setStep('preview');
  };

  const handleDownload = async () => {
    const zip = new JSZip();
    const folder = zip.folder(packageName);

    if (!folder) return;

    generatedFiles.forEach(file => {
      folder.file(file.path, file.content);
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${packageName}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Smartphone className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-bold">Générateur d'Application Mobile</h2>
              <p className="text-sm text-purple-100">Créez une app iOS/Android connectée à Odoo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b">
          {['config', 'features', 'theme', 'preview'].map((s, idx) => (
            <button
              key={s}
              onClick={() => setStep(s as any)}
              disabled={s === 'preview' && generatedFiles.length === 0}
              className={`flex-1 px-4 py-3 font-medium transition-colors ${
                step === s
                  ? 'bg-white border-b-2 border-purple-600 text-purple-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {idx + 1}. {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'config' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Framework Mobile
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setFramework('react-native')}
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
                    onClick={() => setFramework('flutter')}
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
                  onChange={(e) => setAppName(e.target.value)}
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
                  onChange={(e) => setPackageName(e.target.value)}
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
                  onChange={(e) => setOdooUrl(e.target.value)}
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
                  onChange={(e) => setOdooDatabase(e.target.value)}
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
                      {moduleSpec.models.map(m => (
                        <li key={m.name}>{m.description}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'features' && (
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
                    onClick={() => toggleFeature(feature.id)}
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
          )}

          {step === 'theme' && (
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
                      onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                      className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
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
          )}

          {step === 'preview' && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                <Check className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <div className="font-medium text-green-900">Application générée avec succès!</div>
                  <div className="text-sm text-green-700 mt-1">
                    {generatedFiles.length} fichiers créés pour votre application {framework === 'react-native' ? 'React Native' : 'Flutter'}
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                  <div className="font-medium text-gray-900">Fichiers Générés</div>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {generatedFiles.map((file, idx) => (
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
          )}
        </div>

        <div className="border-t px-6 py-4 bg-gray-50 flex justify-between gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Fermer
          </button>
          <div className="flex gap-3">
            {step !== 'config' && step !== 'preview' && (
              <button
                onClick={() => {
                  const steps = ['config', 'features', 'theme', 'preview'];
                  const currentIndex = steps.indexOf(step);
                  setStep(steps[currentIndex - 1] as any);
                }}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Précédent
              </button>
            )}
            {step === 'preview' ? (
              <button
                onClick={handleDownload}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Télécharger l'App
              </button>
            ) : step === 'theme' ? (
              <button
                onClick={handleGenerate}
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
                onClick={() => {
                  const steps = ['config', 'features', 'theme', 'preview'];
                  const currentIndex = steps.indexOf(step);
                  setStep(steps[currentIndex + 1] as any);
                }}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Suivant
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
