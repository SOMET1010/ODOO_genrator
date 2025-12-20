import React, { useState, useEffect } from 'react';
import { X, Loader, FolderOpen, Trash2, Calendar, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { OdooModuleSpec } from '../types/odoo';
import { useAuth } from '../contexts/AuthContext';

interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadProject: (spec: OdooModuleSpec, projectId?: string, customFiles?: Record<string, string>) => void;
}

interface Project {
  id: string;
  name: string;
  technical_name: string;
  created_at: string;
  updated_at: string;
  spec: OdooModuleSpec;
  custom_files: Record<string, string> | null;
  is_imported: boolean;
  original_zip_url: string | null;
  last_edit_mode: string;
}

export default function ProjectsModal({ isOpen, onClose, onLoadProject }: ProjectsModalProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (isOpen) {
      if (user) {
        loadProjects();
      } else {
        setLoading(false);
      }
    }
  }, [isOpen, user]);

  const loadProjects = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (err) {
      setError('Erreur lors du chargement des projets');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadProject = (project: Project) => {
    onLoadProject(project.spec, project.id, project.custom_files || undefined);
    onClose();
  };

  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!confirm('Êtes-vous sûr de vouloir supprimer ce projet?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) throw error;
      setProjects(projects.filter(p => p.id !== projectId));
    } catch (err) {
      setError('Erreur lors de la suppression');
      console.error(err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FolderOpen className="text-blue-600" size={24} />
            <h2 className="text-2xl font-bold text-gray-900">Mes Projets</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="animate-spin text-blue-600" size={32} />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600">{error}</p>
              <button
                onClick={loadProjects}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Réessayer
              </button>
            </div>
          ) : !user ? (
            <div className="text-center py-12">
              <FolderOpen className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600">Connectez-vous pour accéder à vos projets</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600">Aucun projet sauvegardé</p>
              <p className="text-gray-500 text-sm mt-2">
                Créez un module et sauvegardez-le pour le retrouver ici
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => handleLoadProject(project)}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 mb-1">
                        {project.name}
                      </h3>
                      <p className="text-sm text-gray-600 font-mono">
                        {project.technical_name}
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleDeleteProject(project.id, e)}
                      className="text-gray-400 hover:text-red-600 p-1"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="space-y-1 text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} />
                      <span>Créé: {formatDate(project.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} />
                      <span>Modifié: {formatDate(project.updated_at)}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex gap-2 text-xs">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded">
                        {project.spec.models.length} modèle{project.spec.models.length > 1 ? 's' : ''}
                      </span>
                      <span className="px-2 py-1 bg-green-50 text-green-700 rounded">
                        {project.spec.menus.length} menu{project.spec.menus.length > 1 ? 's' : ''}
                      </span>
                    </div>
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
