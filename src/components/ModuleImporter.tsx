import React, { useState } from 'react';
import { Upload, AlertCircle, CheckCircle, FileArchive, Loader, Save, Edit } from 'lucide-react';
import { reverseEngineerModule, ReverseEngineerResult } from '../utils/reverseEngineer';
import { saveImportedModule } from '../utils/moduleLibrary';
import { OdooModuleSpec } from '../types/odoo';

interface ModuleImporterProps {
  onImportComplete: (result: ReverseEngineerResult) => void;
  onCancel: () => void;
  onSaveToLibrary?: () => void;
}

export function ModuleImporter({ onImportComplete, onCancel, onSaveToLibrary }: ModuleImporterProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSavingToLibrary, setIsSavingToLibrary] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importAction, setImportAction] = useState<'edit' | 'library'>('edit');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.zip')) {
      setSelectedFile(file);
      setError(null);
    } else {
      setError('Please upload a valid ZIP file');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setError(null);

    try {
      const result = await reverseEngineerModule(selectedFile);

      if (importAction === 'library') {
        setIsSavingToLibrary(true);
        const { error: saveError } = await saveImportedModule(
          result.spec,
          result.customFiles,
          result.warnings
        );

        if (saveError) {
          setError(saveError.message);
          setIsProcessing(false);
          setIsSavingToLibrary(false);
          return;
        }

        if (onSaveToLibrary) {
          onSaveToLibrary();
        } else {
          onCancel();
        }
      } else {
        onImportComplete(result);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import module');
      setIsProcessing(false);
      setIsSavingToLibrary(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Import Existing Module</h2>
        <p className="text-gray-600 mb-6">
          Upload an existing Odoo module ZIP file to edit it using the visual interface.
        </p>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : selectedFile
              ? 'border-green-500 bg-green-50'
              : 'border-gray-300 bg-gray-50'
          }`}
        >
          {selectedFile ? (
            <div className="flex flex-col items-center">
              <CheckCircle className="w-12 h-12 text-green-500 mb-3" />
              <div className="flex items-center gap-2 mb-2">
                <FileArchive className="w-5 h-5 text-green-600" />
                <span className="text-gray-900 font-medium">{selectedFile.name}</span>
              </div>
              <span className="text-sm text-gray-500">
                {(selectedFile.size / 1024).toFixed(2)} KB
              </span>
              <button
                onClick={() => setSelectedFile(null)}
                className="mt-3 text-sm text-blue-600 hover:text-blue-700"
              >
                Choose different file
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Upload className="w-12 h-12 text-gray-400 mb-3" />
              <p className="text-gray-700 mb-2">
                Drag and drop your module ZIP file here
              </p>
              <p className="text-sm text-gray-500 mb-4">or</p>
              <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Browse Files
                <input
                  type="file"
                  accept=".zip"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-3">Que souhaitez-vous faire ?</h3>
          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="importAction"
                value="edit"
                checked={importAction === 'edit'}
                onChange={(e) => setImportAction(e.target.value as 'edit' | 'library')}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 font-medium text-gray-900">
                  <Edit size={16} />
                  Importer pour éditer
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Charger le module dans l'éditeur visuel pour le modifier
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="importAction"
                value="library"
                checked={importAction === 'library'}
                onChange={(e) => setImportAction(e.target.value as 'edit' | 'library')}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 font-medium text-gray-900">
                  <Save size={16} />
                  Sauvegarder dans ma bibliothèque
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Ajouter le module à votre bibliothèque pour le visualiser et le tester plus tard
                </p>
              </div>
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={!selectedFile || isProcessing}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isProcessing ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                {isSavingToLibrary ? 'Sauvegarde...' : 'Traitement...'}
              </>
            ) : importAction === 'library' ? (
              <>
                <Save size={16} />
                Sauvegarder dans la bibliothèque
              </>
            ) : (
              <>
                <Edit size={16} />
                Importer & Éditer
              </>
            )}
          </button>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">What will be imported:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Module metadata and configuration</li>
            <li>• Models, fields, and relationships</li>
            <li>• Views (form, tree, kanban, etc.)</li>
            <li>• Menus and security rules</li>
            <li>• Custom files (static assets, reports, etc.)</li>
          </ul>
          <p className="text-sm text-blue-700 mt-3">
            All custom code and files will be preserved when you regenerate the module.
          </p>
        </div>
      </div>
    </div>
  );
}
