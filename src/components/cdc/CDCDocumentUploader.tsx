import React, { useState } from 'react';
import { FileText, Upload, AlertCircle } from 'lucide-react';
import { parseDocument } from '../../utils/documentParser';
import { analyzeCDCDocument } from '../../utils/cdcAnalyzer';
import { CDCData } from '../../types/cdc';

interface CDCDocumentUploaderProps {
  onExtracted: (cdcData: Partial<CDCData>) => void;
  onCancel: () => void;
}

export default function CDCDocumentUploader({ onExtracted, onCancel }: CDCDocumentUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  };

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);

    try {
      const text = await parseDocument(file);

      if (!text || text.trim().length < 50) {
        throw new Error('Le document semble vide ou trop court. Veuillez vérifier le contenu.');
      }

      const cdcData = analyzeCDCDocument(text);

      setTimeout(() => {
        onExtracted(cdcData);
      }, 500);

    } catch (err) {
      console.error('Erreur lors du traitement du document:', err);
      setError(err instanceof Error ? err.message : 'Erreur lors du traitement du fichier');
      setIsProcessing(false);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={openFileDialog}
        className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-green-500 bg-green-50'
            : 'border-gray-300 bg-gray-50 hover:border-green-400 hover:bg-green-50'
        } ${isProcessing ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-4">
          {isProcessing ? (
            <>
              <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
              <div>
                <p className="text-lg font-semibold text-gray-900">Analyse en cours...</p>
                <p className="text-sm text-gray-600 mt-1">
                  Extraction et analyse du cahier des charges
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="relative">
                <Upload className="w-16 h-16 text-green-600" />
                <FileText className="w-8 h-8 text-green-400 absolute -bottom-1 -right-1" />
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  Importez votre cahier des charges
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Glissez-déposez ou cliquez pour sélectionner un fichier
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Formats acceptés: PDF, Word (.doc, .docx), TXT
                </p>
              </div>
            </>
          )}
        </div>

        {isDragging && (
          <div className="absolute inset-0 bg-green-100 bg-opacity-50 rounded-xl flex items-center justify-center">
            <p className="text-lg font-semibold text-green-700">Déposez le fichier ici</p>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-900">Erreur</p>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-2">À propos de l'extraction automatique:</p>
            <ul className="space-y-1 text-blue-800">
              <li>• L'outil extrait automatiquement les informations structurées du document</li>
              <li>• Les champs identifiés seront pré-remplis dans le formulaire</li>
              <li>• Vous pourrez vérifier et modifier toutes les informations avant de sauvegarder</li>
              <li>• Structurez votre document avec des titres clairs pour de meilleurs résultats</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}
