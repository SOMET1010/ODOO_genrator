import React, { useState } from 'react';
import { Download, FileCode, FolderTree, Copy, Check, Eye, Code, Loader, Play, Shield, Smartphone } from 'lucide-react';
import { GeneratedFile, OdooModuleSpec } from '../types/odoo';
import OdooPreview from './OdooPreview';
import ModuleSimulator from './ModuleSimulator';
import ValidationPanel from './ValidationPanel';
import MobileAppGenerator from './MobileAppGenerator';
import { validateOdooModule } from '../utils/moduleValidator';
import JSZip from 'jszip';

interface PreviewPanelProps {
  files: GeneratedFile[];
  moduleName: string;
  spec: OdooModuleSpec;
}

type TabType = 'code' | 'preview';

export default function PreviewPanel({ files, moduleName, spec }: PreviewPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('preview');
  const [selectedFile, setSelectedFile] = useState<GeneratedFile | null>(files[0] || null);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [showMobileApp, setShowMobileApp] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [moduleFiles, setModuleFiles] = useState<GeneratedFile[]>(files);

  const handleValidate = () => {
    const result = validateOdooModule(moduleFiles);
    setValidationResult(result);
    setShowValidation(true);
  };

  const handleFilesUpdated = (updatedFiles: GeneratedFile[]) => {
    setModuleFiles(updatedFiles);
    const result = validateOdooModule(updatedFiles);
    setValidationResult(result);
  };

  const downloadModule = async () => {
    setDownloading(true);
    try {
      const zip = new JSZip();
      const moduleFolder = zip.folder(moduleName);

      if (!moduleFolder) {
        throw new Error('Failed to create module folder');
      }

      moduleFiles.forEach(file => {
        moduleFolder.file(file.path, file.content);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${moduleName}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error creating ZIP:', error);
      alert('Erreur lors de la création du fichier ZIP');
    } finally {
      setDownloading(false);
    }
  };

  const copyToClipboard = (content: string, fileName: string) => {
    navigator.clipboard.writeText(content).then(() => {
      setCopiedFile(fileName);
      setTimeout(() => setCopiedFile(null), 2000);
    });
  };

  const filesByDirectory = moduleFiles.reduce((acc, file) => {
    const dir = file.path.includes('/') ? file.path.split('/')[0] : 'root';
    if (!acc[dir]) acc[dir] = [];
    acc[dir].push(file);
    return acc;
  }, {} as Record<string, GeneratedFile[]>);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'python':
        return '🐍';
      case 'xml':
        return '📄';
      case 'csv':
        return '📊';
      default:
        return '📄';
    }
  };

  return (
    <>
      {showSimulator && <ModuleSimulator key={spec.technicalName + '-' + spec.version} spec={spec} files={moduleFiles} onClose={() => setShowSimulator(false)} />}
      {showValidation && validationResult && (
        <ValidationPanel
          files={moduleFiles}
          validationResult={validationResult}
          onFilesUpdated={handleFilesUpdated}
          onClose={() => setShowValidation(false)}
        />
      )}
      {showMobileApp && (
        <MobileAppGenerator
          moduleSpec={spec}
          onClose={() => setShowMobileApp(false)}
        />
      )}

      <div className="h-full flex flex-col bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FolderTree size={24} />
          <div>
            <h2 className="text-xl font-bold">Prévisualisation du Module</h2>
            <p className="text-blue-100 text-sm">{moduleFiles.length} fichiers générés</p>
            {validationResult && (
              <p className="text-blue-100 text-xs mt-1">
                Quality Score: {validationResult.score}/100 {validationResult.passed ? '✅' : '⚠️'}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleValidate}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-medium flex items-center gap-2 transition-colors"
          >
            <Shield size={18} />
            Valider
          </button>
          <button
            onClick={() => setShowSimulator(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center gap-2 transition-colors"
          >
            <Play size={18} />
            Tester le Module
          </button>
          <button
            onClick={() => setShowMobileApp(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium flex items-center gap-2 transition-colors"
          >
            <Smartphone size={18} />
            App Mobile
          </button>
          <button
            onClick={downloadModule}
            disabled={downloading}
            className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {downloading ? <Loader size={18} className="animate-spin" /> : <Download size={18} />}
            {downloading ? 'Téléchargement...' : 'Télécharger ZIP'}
          </button>
        </div>
      </div>

      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex px-6">
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'preview'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Eye size={18} />
            Aperçu du rendu
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'code'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Code size={18} />
            Code source
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'preview' ? (
          <OdooPreview spec={spec} />
        ) : (
          <>
            <div className="w-80 bg-gray-50 border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
              <FolderTree size={16} />
              {moduleName}/
            </div>

            {Object.entries(filesByDirectory).map(([dir, dirFiles]) => (
              <div key={dir} className="mb-4">
                {dir !== 'root' && (
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-600 mb-2 ml-4">
                    📁 {dir}/
                  </div>
                )}

                <div className="space-y-1">
                  {dirFiles.map((file, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedFile(file)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                        selectedFile?.path === file.path
                          ? 'bg-blue-100 text-blue-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{getFileIcon(file.type)}</span>
                      <span className="truncate">
                        {dir === 'root' ? file.path : file.path.split('/').slice(1).join('/')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedFile ? (
            <>
              <div className="bg-gray-100 border-b border-gray-200 px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileCode size={18} className="text-gray-600" />
                  <span className="font-medium text-gray-900">{selectedFile.path}</span>
                  <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded">
                    {selectedFile.type}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(selectedFile.content, selectedFile.path)}
                  className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm flex items-center gap-2 transition-colors"
                >
                  {copiedFile === selectedFile.path ? (
                    <>
                      <Check size={14} className="text-green-600" />
                      Copié!
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      Copier
                    </>
                  )}
                </button>
              </div>

              <div className="flex-1 overflow-auto p-6 bg-gray-900">
                <pre className="text-sm text-gray-100 font-mono whitespace-pre-wrap">
                  <code>{selectedFile.content}</code>
                </pre>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <FileCode size={48} className="mx-auto mb-3 text-gray-400" />
                <p>Sélectionnez un fichier pour le prévisualiser</p>
              </div>
            </div>
          )}
        </div>
          </>
        )}
      </div>

      <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex gap-4">
            <span>📁 {Object.keys(filesByDirectory).length} dossiers</span>
            <span>📄 {files.length} fichiers</span>
          </div>
          <div className="text-xs text-gray-500">
            Odoo EE v19.0
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
