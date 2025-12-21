import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { downloadMarkdown, generateCDCMarkdown, slugify } from '../utils/cdcGenerator';
import CDCGenerator from './CDCGenerator';
import { CDCData } from '../types/cdc';
import CDCDocumentUploader from './cdc/CDCDocumentUploader';
import CDCListHeader from './cdc/CDCListHeader';
import CDCCard from './cdc/CDCCard';
import { LoadingState, NotAuthenticatedState, EmptyState } from './cdc/CDCListStates';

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

  const handleUploadedDocumentExtracted = (cdcData: Partial<CDCData>) => {
    setUploadedData(cdcData);
    setShowUploader(false);
    setShowGenerator(true);
  };

  if (showGenerator) {
    const docToEdit = editingDoc || (uploadedData ? { data: uploadedData } : null);
    return <CDCGenerator onClose={handleGeneratorClose} editingDoc={docToEdit} />;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        <CDCListHeader
          onUpload={handleUploadCDC}
          onNewCDC={handleNewCDC}
          onClose={onClose}
        />

        <div className="flex-1 overflow-y-auto p-6">
          {showUploader ? (
            <CDCDocumentUploader
              onExtracted={handleUploadedDocumentExtracted}
              onCancel={() => setShowUploader(false)}
            />
          ) : loading ? (
            <LoadingState />
          ) : !user ? (
            <NotAuthenticatedState />
          ) : documents.length === 0 ? (
            <EmptyState onNewCDC={handleNewCDC} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => (
                <CDCCard
                  key={doc.id}
                  document={doc}
                  onEdit={() => handleEdit(doc)}
                  onExport={() => handleExport(doc)}
                  onDelete={() => handleDelete(doc.id)}
                  onSelectForModule={onSelectForModule ? () => onSelectForModule(doc.data) : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
