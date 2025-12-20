import React, { useState, useRef } from 'react';
import { Upload, FileText, Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { parseDocument } from '../utils/documentParser';
import { analyzeSpecification } from '../utils/specificationAnalyzer';
import { OdooModuleSpec } from '../types/odoo';

interface DocumentUploaderProps {
  onSpecificationExtracted: (spec: OdooModuleSpec) => void;
}

export default function DocumentUploader({ onSpecificationExtracted }: DocumentUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    setSuccess(false);

    try {
      const text = await parseDocument(file);

      if (!text || text.trim().length < 50) {
        throw new Error('Le document semble vide ou trop court. Veuillez vérifier le contenu.');
      }

      const specification = analyzeSpecification(text);

      setSuccess(true);
      setTimeout(() => {
        onSpecificationExtracted(specification);
      }, 500);

    } catch (err) {
      console.error('Erreur lors du traitement du document:', err);
      setError(err instanceof Error ? err.message : 'Erreur lors du traitement du fichier');
    } finally {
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
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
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
              <Loader className="w-16 h-16 text-blue-600 animate-spin" />
              <div>
                <p className="text-lg font-semibold text-gray-900">Analyse en cours...</p>
                <p className="text-sm text-gray-600 mt-1">
                  Extraction et analyse du cahier des charges
                </p>
              </div>
            </>
          ) : success ? (
            <>
              <CheckCircle className="w-16 h-16 text-green-600" />
              <div>
                <p className="text-lg font-semibold text-gray-900">Document analysé avec succès!</p>
                <p className="text-sm text-gray-600 mt-1">
                  Le formulaire a été automatiquement rempli
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="relative">
                <Upload className="w-16 h-16 text-blue-600" />
                <FileText className="w-8 h-8 text-blue-400 absolute -bottom-1 -right-1" />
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
          <div className="absolute inset-0 bg-blue-100 bg-opacity-50 rounded-xl flex items-center justify-center">
            <p className="text-lg font-semibold text-blue-700">Déposez le fichier ici</p>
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

      <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900">
            <p className="font-semibold mb-1">Important: Vérification requise</p>
            <p className="text-amber-800">
              L'extraction automatique peut ne pas être parfaite. Vérifiez attentivement tous les champs,
              modifiez les informations si nécessaire, et ajoutez les détails manquants avant de générer le module.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-2">Conseils pour un meilleur résultat:</p>
            <ul className="space-y-1 text-blue-800 mb-3">
              <li>• Structurez votre cahier des charges avec des titres clairs</li>
              <li>• Listez les modèles et leurs champs de manière détaillée</li>
              <li>• Précisez les types de champs (texte, nombre, date, etc.)</li>
              <li>• Indiquez les champs obligatoires</li>
            </ul>
            <details className="mt-2">
              <summary className="font-medium cursor-pointer hover:text-blue-700">
                Voir un exemple de structure recommandée
              </summary>
              <div className="mt-2 p-3 bg-white rounded border border-blue-200 text-xs font-mono">
                <pre className="whitespace-pre-wrap">{`# Nom du Module: Gestion des Projets

Catégorie: Project Management
Auteur: Mon Entreprise

## Description
Ce module permet de gérer les projets et tâches.

## Modèle: Projet

- Nom (texte, obligatoire)
- Description (texte long)
- Date de début (date)
- Date de fin (date)
- Budget (montant)
- Responsable (many2one vers res.users)
- État (selection: brouillon, en cours, terminé)

## Modèle: Tâche

- Titre (texte, obligatoire)
- Description (texte)
- Projet (many2one vers projet)
- Assigné à (many2one vers res.users)
- Priorité (selection: basse, normale, haute)
- Date limite (date)

## Menus
- Projets > Tous les Projets
- Projets > Mes Tâches`}</pre>
              </div>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
