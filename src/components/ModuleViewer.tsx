import React, { useState } from 'react';
import {
  X,
  Eye,
  Code,
  Database,
  Shield,
  FileText,
  Play,
  Download,
  Copy,
  Edit,
  Star,
  StarOff,
  Package,
  Info,
  Loader,
  Bug
} from 'lucide-react';
import { ImportedModule, toggleFavorite, duplicateModule } from '../utils/moduleLibrary';
import { OdooModuleSpec, GeneratedFile } from '../types/odoo';
import OdooPreview from './OdooPreview';
import ModuleSimulator from './ModuleSimulator';
import ModuleDebugger from './ModuleDebugger';
import JSZip from 'jszip';

interface ModuleViewerProps {
  module: ImportedModule;
  onClose: () => void;
  onEdit?: (module: ImportedModule) => void;
  onModuleUpdated?: () => void;
}

type TabType = 'preview' | 'structure' | 'models' | 'security' | 'documentation' | 'debugger';

export default function ModuleViewer({
  module,
  onClose,
  onEdit,
  onModuleUpdated
}: ModuleViewerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('preview');
  const [showSimulator, setShowSimulator] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(module.is_favorite);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);

  const handleToggleFavorite = async () => {
    const newFavoriteState = !isFavorite;
    setIsFavorite(newFavoriteState);

    const { error } = await toggleFavorite(module.id, newFavoriteState);

    if (error) {
      setIsFavorite(!newFavoriteState);
      alert('Erreur lors de la mise à jour des favoris');
    } else if (onModuleUpdated) {
      onModuleUpdated();
    }
  };

  const handleDuplicate = async () => {
    setIsDuplicating(true);
    const { data, error } = await duplicateModule(module.id);

    if (error || !data) {
      alert('Erreur lors de la duplication du module');
    } else {
      alert('Module dupliqué avec succès !');
      if (onModuleUpdated) {
        onModuleUpdated();
      }
    }
    setIsDuplicating(false);
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      const moduleFolder = zip.folder(module.technical_name);

      if (!moduleFolder) {
        throw new Error('Failed to create module folder');
      }

      Object.entries(module.custom_files).forEach(([path, content]) => {
        const relativePath = path.replace(/^[^/]+\//, '');
        moduleFolder.file(relativePath, content);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${module.technical_name}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading module:', error);
      alert('Erreur lors du téléchargement du module');
    } finally {
      setIsDownloading(false);
    }
  };

  const filesList = Object.keys(module.custom_files).sort();
  const filesByDirectory = filesList.reduce((acc, file) => {
    const parts = file.split('/');
    const dir = parts.length > 1 ? parts[1] : 'root';
    if (!acc[dir]) acc[dir] = [];
    acc[dir].push(file);
    return acc;
  }, {} as Record<string, string[]>);

  const getFileIcon = (filename: string) => {
    if (filename.endsWith('.py')) return '🐍';
    if (filename.endsWith('.xml')) return '📄';
    if (filename.endsWith('.csv')) return '📊';
    if (filename.endsWith('.js')) return '📜';
    if (filename.endsWith('.css') || filename.endsWith('.scss')) return '🎨';
    return '📄';
  };

  return (
    <>
      {showSimulator && (
        <ModuleSimulator
          key={module.spec.technicalName + '-' + module.spec.version + '-' + module.id}
          spec={module.spec}
          files={module.files}
          onClose={() => setShowSimulator(false)}
        />
      )}

      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-7xl max-h-[95vh] flex flex-col overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-4">
              <Package size={32} />
              <div>
                <h1 className="text-2xl font-bold">{module.name}</h1>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-purple-100 text-sm">v{module.version}</span>
                  <span className="text-purple-100 text-sm">•</span>
                  <span className="text-purple-100 text-sm">Odoo {module.odoo_version}</span>
                  <span className="text-purple-100 text-sm">•</span>
                  <span className="text-purple-100 text-sm">{module.category}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleFavorite}
                className="p-2 hover:bg-purple-800 rounded-lg transition-colors"
                title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              >
                {isFavorite ? <Star size={20} fill="currentColor" /> : <StarOff size={20} />}
              </button>

              <button
                onClick={() => setShowSimulator(true)}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-2 transition-colors"
                title="Tester le module"
              >
                <Play size={18} />
                Tester
              </button>

              <button
                onClick={handleDuplicate}
                disabled={isDuplicating}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                title="Dupliquer le module"
              >
                {isDuplicating ? <Loader size={18} className="animate-spin" /> : <Copy size={18} />}
                Dupliquer
              </button>

              {onEdit && (
                <button
                  onClick={() => onEdit(module)}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg flex items-center gap-2 transition-colors"
                  title="Éditer le module"
                >
                  <Edit size={18} />
                  Éditer
                </button>
              )}

              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="px-4 py-2 bg-white text-purple-600 hover:bg-purple-50 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                title="Télécharger le module"
              >
                {isDownloading ? <Loader size={18} className="animate-spin" /> : <Download size={18} />}
                ZIP
              </button>

              <button
                onClick={onClose}
                className="p-2 hover:bg-purple-800 rounded-lg transition-colors"
                title="Fermer"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="border-b border-gray-200 bg-gray-50">
            <div className="flex px-6">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'preview'
                    ? 'border-purple-600 text-purple-600 font-medium'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Eye size={18} />
                Aperçu Visuel
              </button>
              <button
                onClick={() => setActiveTab('structure')}
                className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'structure'
                    ? 'border-purple-600 text-purple-600 font-medium'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Code size={18} />
                Structure & Code
              </button>
              <button
                onClick={() => setActiveTab('models')}
                className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'models'
                    ? 'border-purple-600 text-purple-600 font-medium'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Database size={18} />
                Modèles
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'security'
                    ? 'border-purple-600 text-purple-600 font-medium'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Shield size={18} />
                Sécurité
              </button>
              <button
                onClick={() => setActiveTab('documentation')}
                className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'documentation'
                    ? 'border-purple-600 text-purple-600 font-medium'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileText size={18} />
                Documentation
              </button>
              <button
                onClick={() => setActiveTab('debugger')}
                className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'debugger'
                    ? 'border-purple-600 text-purple-600 font-medium'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Bug size={18} />
                Debugger & IA
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            {activeTab === 'preview' && (
              <div className="h-full">
                <OdooPreview spec={module.spec} />
              </div>
            )}

            {activeTab === 'structure' && (
              <div className="h-full flex">
                <div className="w-80 bg-gray-50 border-r border-gray-200 overflow-y-auto p-4">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Code size={18} />
                    Fichiers ({filesList.length})
                  </h3>
                  {Object.entries(filesByDirectory).map(([dir, files]) => (
                    <div key={dir} className="mb-4">
                      {dir !== 'root' && (
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                          📁 {dir}/
                        </div>
                      )}
                      <div className="space-y-1 ml-4">
                        {files.map((file) => (
                          <button
                            key={file}
                            onClick={() => setSelectedFile(file)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                              selectedFile === file
                                ? 'bg-purple-100 text-purple-700 font-medium'
                                : 'text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            <span>{getFileIcon(file)}</span>
                            <span className="truncate">
                              {file.split('/').pop()}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex-1 flex flex-col overflow-hidden">
                  {selectedFile ? (
                    <>
                      <div className="bg-gray-100 border-b border-gray-200 px-6 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Code size={18} className="text-gray-600" />
                          <span className="font-medium text-gray-900">{selectedFile}</span>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(module.custom_files[selectedFile] || '');
                          }}
                          className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm flex items-center gap-2 transition-colors"
                        >
                          <Copy size={14} />
                          Copier
                        </button>
                      </div>
                      <div className="flex-1 overflow-auto p-6 bg-gray-900">
                        <pre className="text-sm text-gray-100 font-mono whitespace-pre-wrap">
                          <code>{module.custom_files[selectedFile]}</code>
                        </pre>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                      <div className="text-center">
                        <Code size={48} className="mx-auto mb-3 text-gray-400" />
                        <p>Sélectionnez un fichier pour voir son contenu</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'models' && (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Modèles définis ({module.spec.models.length})
                  </h3>
                  <p className="text-gray-600">
                    Liste complète des modèles Odoo et leurs champs
                  </p>
                </div>

                <div className="space-y-6">
                  {module.spec.models.map((model) => (
                    <div key={model.name} className="bg-white border border-gray-200 rounded-lg shadow-sm">
                      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                        <h4 className="text-lg font-bold text-gray-900">{model.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{model.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>Table: {model.tableName}</span>
                          {model.inherits && <span>Hérite de: {model.inherits}</span>}
                          <span>{model.fields.length} champs</span>
                        </div>
                      </div>
                      <div className="p-6">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Champ</th>
                              <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Type</th>
                              <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Libellé</th>
                              <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Options</th>
                            </tr>
                          </thead>
                          <tbody>
                            {model.fields.map((field) => (
                              <tr key={field.name} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="py-2 px-3 text-sm font-mono text-gray-900">{field.name}</td>
                                <td className="py-2 px-3 text-sm">
                                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                                    {field.type}
                                  </span>
                                </td>
                                <td className="py-2 px-3 text-sm text-gray-700">{field.label}</td>
                                <td className="py-2 px-3 text-sm text-gray-600">
                                  <div className="flex gap-2">
                                    {field.required && (
                                      <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs">
                                        Requis
                                      </span>
                                    )}
                                    {field.readonly && (
                                      <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                                        Lecture seule
                                      </span>
                                    )}
                                    {field.relatedModel && (
                                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                                        → {field.relatedModel}
                                      </span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Configuration de sécurité</h3>
                  <p className="text-gray-600">
                    Groupes d'utilisateurs et règles d'accès définies dans ce module
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-4">
                      Groupes ({module.spec.security.groups.length})
                    </h4>
                    {module.spec.security.groups.length > 0 ? (
                      <div className="space-y-3">
                        {module.spec.security.groups.map((group) => (
                          <div key={group.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                              <div className="font-medium text-gray-900">{group.name}</div>
                              <div className="text-sm text-gray-600">ID: {group.id}</div>
                            </div>
                            <span className="text-xs text-gray-500">{group.category}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">Aucun groupe défini</p>
                    )}
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-4">
                      Règles d'accès ({module.spec.security.rules.length})
                    </h4>
                    {module.spec.security.rules.length > 0 ? (
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Modèle</th>
                            <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Groupes</th>
                            <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Permissions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {module.spec.security.rules.map((rule, index) => (
                            <tr key={index} className="border-b border-gray-100">
                              <td className="py-2 px-3 text-sm font-mono text-gray-900">{rule.model}</td>
                              <td className="py-2 px-3 text-sm text-gray-700">
                                {rule.groups.join(', ') || 'Tous'}
                              </td>
                              <td className="py-2 px-3 text-sm">
                                <div className="flex gap-1">
                                  {rule.permissions.map((perm) => (
                                    <span key={perm} className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                                      {perm}
                                    </span>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="text-gray-500 text-sm">Aucune règle d'accès définie</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'documentation' && (
              <div className="p-6">
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex items-start gap-4">
                      <Info size={24} className="text-blue-600 flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-3">
                          Informations du module
                        </h3>
                        <dl className="space-y-3">
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Nom</dt>
                            <dd className="text-base text-gray-900">{module.name}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Nom technique</dt>
                            <dd className="text-base font-mono text-gray-900">{module.technical_name}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Version</dt>
                            <dd className="text-base text-gray-900">{module.version} (Odoo {module.odoo_version})</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Auteur</dt>
                            <dd className="text-base text-gray-900">{module.author || 'Non spécifié'}</dd>
                          </div>
                          {module.website && (
                            <div>
                              <dt className="text-sm font-medium text-gray-500">Site web</dt>
                              <dd className="text-base text-blue-600">
                                <a href={module.website} target="_blank" rel="noopener noreferrer">
                                  {module.website}
                                </a>
                              </dd>
                            </div>
                          )}
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Licence</dt>
                            <dd className="text-base text-gray-900">{module.license}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Catégorie</dt>
                            <dd className="text-base text-gray-900">{module.category}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Résumé</h3>
                    <p className="text-gray-700">{module.summary || 'Aucun résumé disponible'}</p>
                  </div>

                  {module.description && (
                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-3">Description</h3>
                      <div className="text-gray-700 whitespace-pre-wrap">{module.description}</div>
                    </div>
                  )}

                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Dépendances</h3>
                    <div className="flex flex-wrap gap-2">
                      {module.spec.depends.map((dep) => (
                        <span key={dep} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Statistiques</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-3xl font-bold text-purple-600">{module.model_count}</div>
                        <div className="text-sm text-gray-600 mt-1">Modèles</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-3xl font-bold text-purple-600">{module.file_count}</div>
                        <div className="text-sm text-gray-600 mt-1">Fichiers</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-3xl font-bold text-purple-600">{module.spec.menus.length}</div>
                        <div className="text-sm text-gray-600 mt-1">Menus</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-3xl font-bold text-purple-600">
                          {module.spec.security.groups.length}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">Groupes</div>
                      </div>
                    </div>
                  </div>

                  {module.import_warnings.length > 0 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
                      <h3 className="text-lg font-bold text-yellow-900 mb-3">
                        Avertissements d'import
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-yellow-800">
                        {module.import_warnings.map((warning, index) => (
                          <li key={index} className="text-sm">{warning}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'debugger' && (
              <div className="h-full">
                <ModuleDebugger
                  spec={module.spec}
                  files={module.custom_files}
                  onApplyFix={(updatedSpec) => {
                    // TODO: Implement spec update logic
                    console.log('Updated spec:', updatedSpec);
                    alert('Correction appliquée ! Pour sauvegarder, utilisez le bouton Éditer.');
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
