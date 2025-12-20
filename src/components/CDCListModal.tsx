import React, { useState, useEffect } from 'react';
import { FileText, Download, Edit2, Trash2, Plus, Clock, CheckCircle, AlertCircle, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { downloadMarkdown, generateCDCMarkdown, slugify } from '../utils/cdcGenerator';
import CDCGenerator from './CDCGenerator';
import { parseDocument } from '../utils/documentParser';
import { analyzeCDCDocument } from '../utils/cdcAnalyzer';
import { CDCData } from '../types/cdc';

interface CDCDocument {
  id: string;
  project_name: string;
  client_name: string;
  owner_direction: string;
  version: string;
  status: 'draft' | 'review' | 'validated';
  data: any;
  created_at: string;
  updated_at: string;
}

interface CDCListModalProps {
  onClose: () => void;
  onSelectForModule?: (cdcData: any) => void;
}

interface CDCDocumentUploaderProps {
  onExtracted: (cdcData: Partial<CDCData>) => void;
  onCancel: () => void;
}

function CDCDocumentUploader({ onExtracted, onCancel }: CDCDocumentUploaderProps) {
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

export default function CDCListModal({ onClose, onSelectForModule }: CDCListModalProps) {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<CDCDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDoc, setEditingDoc] = useState<CDCDocument | null>(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [uploadedData, setUploadedData] = useState<Partial<CDCData> | null>(null);

  useEffect(() => {
    if (user) {
      loadDocuments();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadDocuments = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('specifications_docs')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) return;

    try {
      const { error } = await supabase
        .from('specifications_docs')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setDocuments(documents.filter(doc => doc.id !== id));
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleExport = (doc: CDCDocument) => {
    const markdown = generateCDCMarkdown(doc.data);
    const filename = `cdc_odoo19_${slugify(doc.project_name)}.md`;
    downloadMarkdown(markdown, filename);
  };

  const handleEdit = (doc: CDCDocument) => {
    setEditingDoc(doc);
    setShowGenerator(true);
  };

  const handleNewCDC = () => {
    setEditingDoc(null);
    setShowGenerator(true);
  };

  const handleGeneratorClose = () => {
    setShowGenerator(false);
    setEditingDoc(null);
    setUploadedData(null);
    loadDocuments();
  };

  const handleUploadCDC = () => {
    setShowUploader(true);
  };

  const handleUploadedDocumentExtracted = async (cdcData: Partial<CDCData>) => {
    setUploadedData(cdcData);
    setShowUploader(false);
    setShowGenerator(true);
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      draft: { icon: Clock, color: 'bg-yellow-100 text-yellow-700', label: 'Brouillon' },
      review: { icon: AlertCircle, color: 'bg-blue-100 text-blue-700', label: 'En revue' },
      validated: { icon: CheckCircle, color: 'bg-green-100 text-green-700', label: 'Validé' }
    };

    const badge = badges[status as keyof typeof badges] || badges.draft;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${badge.color}`}>
        <Icon className="w-3 h-3" />
        {badge.label}
      </span>
    );
  };

  if (showGenerator) {
    const docToEdit = editingDoc || (uploadedData ? { data: uploadedData } : null);
    return <CDCGenerator onClose={handleGeneratorClose} editingDoc={docToEdit} />;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Mes Cahiers des Charges</h2>
              <p className="text-gray-600 mt-1">Gérez vos documents de spécifications Odoo</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleUploadCDC}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Importer un CDC
              </button>
              <button
                onClick={handleNewCDC}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Nouveau CDC
              </button>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {showUploader ? (
            <CDCDocumentUploader onExtracted={handleUploadedDocumentExtracted} onCancel={() => setShowUploader(false)} />
          ) : loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 mt-4">Chargement...</p>
            </div>
          ) : !user ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Connectez-vous pour accéder à vos cahiers des charges</p>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Aucun cahier des charges pour le moment</p>
              <button
                onClick={handleNewCDC}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Créer mon premier CDC
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <FileText className="w-8 h-8 text-blue-600" />
                    {getStatusBadge(doc.status)}
                  </div>

                  <h3 className="font-semibold text-gray-800 mb-1 truncate">
                    {doc.project_name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-1">{doc.client_name}</p>
                  <p className="text-xs text-gray-500 mb-3">{doc.owner_direction}</p>

                  <div className="text-xs text-gray-500 mb-4">
                    <div>Version: {doc.version}</div>
                    <div>Modifié: {new Date(doc.updated_at).toLocaleDateString('fr-FR')}</div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(doc)}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 flex items-center justify-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      Éditer
                    </button>
                    <button
                      onClick={() => handleExport(doc)}
                      className="px-3 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                      title="Télécharger"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    {onSelectForModule && (
                      <button
                        onClick={() => onSelectForModule(doc.data)}
                        className="px-3 py-2 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
                        title="Générer module"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
