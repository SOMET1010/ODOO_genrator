import React, { useState } from 'react';
import { ImportedModule, toggleFavorite, duplicateModule } from '../utils/moduleLibrary';
import ModuleSimulator from './ModuleSimulator';
import ModuleDebugger from './ModuleDebugger';
import OdooPreview from './OdooPreview';
import ModuleViewerHeader from './viewer/ModuleViewerHeader';
import ModuleViewerTabs, { TabType } from './viewer/ModuleViewerTabs';
import FileTree from './viewer/FileTree';
import CodeViewer from './viewer/CodeViewer';
import ModelsTab from './viewer/ModelsTab';
import SecurityTab from './viewer/SecurityTab';
import DocumentationTab from './viewer/DocumentationTab';
import JSZip from 'jszip';

interface ModuleViewerProps {
  module: ImportedModule;
  onClose: () => void;
  onEdit?: (module: ImportedModule) => void;
  onModuleUpdated?: () => void;
}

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

  const handleCopyCode = () => {
    if (selectedFile) {
      navigator.clipboard.writeText(module.custom_files[selectedFile] || '');
    }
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
          <ModuleViewerHeader
            moduleName={module.name}
            version={module.version}
            odooVersion={module.odoo_version}
            category={module.category}
            isFavorite={isFavorite}
            isDownloading={isDownloading}
            isDuplicating={isDuplicating}
            onToggleFavorite={handleToggleFavorite}
            onTest={() => setShowSimulator(true)}
            onDuplicate={handleDuplicate}
            onEdit={onEdit ? () => onEdit(module) : undefined}
            onDownload={handleDownload}
            onClose={onClose}
          />

          <ModuleViewerTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          <div className="flex-1 overflow-auto">
            {activeTab === 'preview' && (
              <div className="h-full">
                <OdooPreview spec={module.spec} />
              </div>
            )}

            {activeTab === 'structure' && (
              <div className="h-full flex">
                <FileTree
                  files={module.custom_files}
                  selectedFile={selectedFile}
                  onFileSelect={setSelectedFile}
                />
                <CodeViewer
                  selectedFile={selectedFile}
                  fileContent={selectedFile ? module.custom_files[selectedFile] || '' : ''}
                  onCopy={handleCopyCode}
                />
              </div>
            )}

            {activeTab === 'models' && (
              <ModelsTab models={module.spec.models} />
            )}

            {activeTab === 'security' && (
              <SecurityTab security={module.spec.security} />
            )}

            {activeTab === 'documentation' && (
              <DocumentationTab module={module} />
            )}

            {activeTab === 'debugger' && (
              <div className="h-full">
                <ModuleDebugger
                  spec={module.spec}
                  files={module.custom_files}
                  onApplyFix={(updatedSpec) => {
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
