import React, { useState } from 'react';
import { Package, Code2, Eye, Upload as UploadIcon, Save, FolderOpen, FileText, User, LogOut, ArrowRight, Plus, Edit, BookOpen, Shield, UserCircle, GitBranch, Library, TestTube } from 'lucide-react';
import ModuleForm from './components/ModuleForm';
import PreviewPanel from './components/PreviewPanel';
import DocumentUploader from './components/DocumentUploader';
import AuthModal from './components/AuthModal';
import ProjectsModal from './components/ProjectsModal';
import TemplatesModal from './components/TemplatesModal';
import ModuleMigration from './components/ModuleMigration';
import { ModuleImporter } from './components/ModuleImporter';
import ModuleLibrary from './components/ModuleLibrary';
import CDCListModal from './components/CDCListModal';
import UserProfile from './components/UserProfile';
import RoleManagement from './components/RoleManagement';
import VersionHistory from './components/VersionHistory';
import VersionComparison from './components/VersionComparison';
import KnowledgeBase from './components/KnowledgeBase';
import ModuleTestSimulator from './components/ModuleTestSimulator';
import { OdooModuleSpec, GeneratedFile } from './types/odoo';
import { generateModuleWithPreservation } from './utils/intelligentExport';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import { ReverseEngineerResult } from './utils/reverseEngineer';
import { createVersion, getLatestVersion, ProjectVersion } from './utils/versionManager';
import { ImportedModule } from './utils/moduleLibrary';

type AppMode = 'home' | 'create' | 'migrate' | 'edit' | 'cdc' | 'knowledge' | 'simulator';

function App() {
  const [appMode, setAppMode] = useState<AppMode>('home');
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[] | null>(null);
  const [currentSpec, setCurrentSpec] = useState<OdooModuleSpec | null>(null);
  const [extractedSpec, setExtractedSpec] = useState<OdooModuleSpec | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'form' | 'preview'>('upload');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [cdcModalOpen, setCdcModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [roleManagementModalOpen, setRoleManagementModalOpen] = useState(false);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [versionComparisonOpen, setVersionComparisonOpen] = useState(false);
  const [compareVersions, setCompareVersions] = useState<{ v1: ProjectVersion; v2: ProjectVersion } | null>(null);
  const [currentProjectId, setCurrentProjectId] = useState<string | undefined>(undefined);
  const [currentVersionNumber, setCurrentVersionNumber] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [customFiles, setCustomFiles] = useState<Map<string, string>>(new Map());
  const [isEditMode, setIsEditMode] = useState(false);
  const [importWarnings, setImportWarnings] = useState<string[]>([]);

  const { user, signOut } = useAuth();

  const handleGenerate = async (spec: OdooModuleSpec) => {
    if (isEditMode && customFiles.size > 0) {
      const result = await generateModuleWithPreservation(spec, {
        preserveCustomCode: true,
        customFiles: customFiles,
      });

      const filesArray: GeneratedFile[] = [];
      const zip = await import('jszip');
      const JSZip = zip.default;
      const zipData = await JSZip.loadAsync(result.zipBlob);

      for (const [path, file] of Object.entries(zipData.files)) {
        if (!file.dir) {
          const content = await file.async('string');
          const relativePath = path.substring(path.indexOf('/') + 1);
          filesArray.push({
            path: relativePath,
            content,
            type: path.endsWith('.py') ? 'python' : path.endsWith('.xml') ? 'xml' : path.endsWith('.csv') ? 'csv' : 'other',
          });
        }
      }

      setGeneratedFiles(filesArray);
      setImportWarnings(result.warnings);
    } else {
      const { generateAllFiles } = await import('./utils/odooGenerators');
      const files = generateAllFiles(spec);
      setGeneratedFiles(files);
    }

    setCurrentSpec(spec);
    setActiveTab('preview');
  };

  const handleReset = () => {
    setGeneratedFiles(null);
    setCurrentSpec(null);
    setExtractedSpec(null);
    setCurrentProjectId(undefined);
    setCustomFiles(new Map());
    setIsEditMode(false);
    setImportWarnings([]);
    setActiveTab('upload');
    setAppMode('home');
  };

  const handleSpecificationExtracted = (spec: OdooModuleSpec) => {
    setExtractedSpec(spec);
    setActiveTab('form');
  };

  const handleManualEntry = () => {
    setExtractedSpec(null);
    setActiveTab('form');
  };

  const handleLoadFromTemplate = (spec: OdooModuleSpec) => {
    setExtractedSpec(spec);
    setCurrentSpec(spec);
    setActiveTab('form');
  };

  const handleLoadProject = async (spec: OdooModuleSpec, projectId?: string, projectCustomFiles?: Record<string, string>) => {
    setExtractedSpec(spec);
    setCurrentSpec(spec);
    setCurrentProjectId(projectId);

    if (projectCustomFiles) {
      const filesMap = new Map(Object.entries(projectCustomFiles));
      setCustomFiles(filesMap);
      setIsEditMode(true);
    }

    const { generateAllFiles } = await import('./utils/odooGenerators');
    const files = generateAllFiles(spec);
    setGeneratedFiles(files);
    setActiveTab('form');
  };

  const handleSaveProject = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    if (!currentSpec) {
      alert('Aucun module à sauvegarder');
      return;
    }

    setSaving(true);
    try {
      const customFilesObj = Object.fromEntries(customFiles);
      let projectId = currentProjectId;

      if (currentProjectId) {
        const { error } = await supabase
          .from('projects')
          .update({
            name: currentSpec.name,
            technical_name: currentSpec.technicalName,
            spec: currentSpec,
            custom_files: customFilesObj,
            is_imported: isEditMode,
            last_edit_mode: isEditMode ? 'edit' : 'create',
          })
          .eq('id', currentProjectId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('projects')
          .insert({
            user_id: user.id,
            name: currentSpec.name,
            technical_name: currentSpec.technicalName,
            spec: currentSpec,
            custom_files: customFilesObj,
            is_imported: isEditMode,
            last_edit_mode: isEditMode ? 'edit' : 'create',
          })
          .select()
          .single();

        if (error) throw error;
        projectId = data.id;
        setCurrentProjectId(data.id);
      }

      if (projectId) {
        const newVersion = await createVersion(projectId, currentSpec, customFilesObj, true);
        if (newVersion) {
          setCurrentVersionNumber(newVersion.version_number);
          alert(`Projet sauvegardé avec succès! Version ${newVersion.version_number} créée.`);
        } else {
          alert('Projet sauvegardé avec succès!');
        }
      }
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleImportComplete = (result: ReverseEngineerResult) => {
    setExtractedSpec(result.spec);
    setCurrentSpec(result.spec);
    setCustomFiles(result.customFiles);
    setIsEditMode(true);
    setImportWarnings(result.warnings);
    setImportModalOpen(false);
    setAppMode('edit');
    setActiveTab('form');
  };

  const handleEditModuleFromLibrary = (module: ImportedModule) => {
    const customFilesMap = new Map(Object.entries(module.custom_files));
    setExtractedSpec(module.spec);
    setCurrentSpec(module.spec);
    setCustomFiles(customFilesMap);
    setIsEditMode(true);
    setImportWarnings(module.import_warnings);
    setLibraryModalOpen(false);
    setAppMode('edit');
    setActiveTab('form');
  };

  const handleLibrarySaveComplete = () => {
    setImportModalOpen(false);
    setLibraryModalOpen(true);
  };

  const handleSignOut = async () => {
    await signOut();
    setShowUserMenu(false);
    handleReset();
  };

  const handleVersionRestore = (spec: OdooModuleSpec, customFiles: Record<string, string>) => {
    setCurrentSpec(spec);
    setExtractedSpec(spec);
    setCustomFiles(new Map(Object.entries(customFiles)));
    handleGenerate(spec);
    setVersionHistoryOpen(false);
  };

  const handleVersionCompare = (v1: ProjectVersion, v2: ProjectVersion) => {
    setCompareVersions({ v1, v2 });
    setVersionHistoryOpen(false);
    setVersionComparisonOpen(true);
  };

  const loadVersionInfo = async () => {
    if (currentProjectId) {
      const latestVersion = await getLatestVersion(currentProjectId);
      if (latestVersion) {
        setCurrentVersionNumber(latestVersion.version_number);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Package size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Générateur de Modules Odoo EE
                </h1>
                <p className="text-sm text-gray-600">
                  Créez des modules Odoo complets (v17 / v18 / v19) depuis un cahier des charges
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {appMode !== 'home' && (
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                >
                  Accueil
                </button>
              )}

              {appMode === 'create' && !generatedFiles && (
                <>
                  <button
                    onClick={() => setTemplatesModalOpen(true)}
                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium flex items-center gap-2 transition-colors"
                  >
                    <FileText size={18} />
                    Modèles
                  </button>
                  {user && (
                    <>
                      <button
                        onClick={() => setCdcModalOpen(true)}
                        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium flex items-center gap-2 transition-colors"
                      >
                        <BookOpen size={18} />
                        Mes CDC
                      </button>
                      <button
                        onClick={() => setProjectsModalOpen(true)}
                        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium flex items-center gap-2 transition-colors"
                      >
                        <FolderOpen size={18} />
                        Mes Projets
                      </button>
                    </>
                  )}
                </>
              )}

              {generatedFiles && currentSpec && (
                <>
                  {currentProjectId && user && (
                    <button
                      onClick={() => { setVersionHistoryOpen(true); loadVersionInfo(); }}
                      className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium flex items-center gap-2 transition-colors"
                    >
                      <GitBranch size={18} />
                      Historique
                      {currentVersionNumber > 0 && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                          v{currentVersionNumber}
                        </span>
                      )}
                    </button>
                  )}
                  <button
                    onClick={handleSaveProject}
                    disabled={saving}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <Save size={18} />
                    {saving ? 'Sauvegarde...' : currentProjectId ? 'Mettre à jour' : 'Sauvegarder'}
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                  >
                    Nouveau Module
                  </button>
                </>
              )}

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <User size={20} />
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                      <div className="px-4 py-2 text-sm text-gray-600 border-b border-gray-200">
                        {user.email}
                      </div>
                      <button
                        onClick={() => {
                          setProfileModalOpen(true);
                          setShowUserMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                      >
                        <UserCircle size={16} />
                        Mon Profil
                      </button>
                      <button
                        onClick={() => {
                          setRoleManagementModalOpen(true);
                          setShowUserMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                      >
                        <Shield size={16} />
                        Gestion des Utilisateurs
                      </button>
                      <div className="border-t border-gray-200 my-1"></div>
                      <button
                        onClick={handleSignOut}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut size={16} />
                        Déconnexion
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2 transition-colors"
                >
                  <User size={18} />
                  Connexion
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {appMode === 'home' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 max-w-7xl mx-auto mt-12">
            <button
              onClick={() => setAppMode('cdc')}
              className="group bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 hover:border-orange-500 hover:shadow-2xl transition-all"
            >
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BookOpen className="text-white" size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">
                Cahier des Charges
              </h2>
              <p className="text-gray-600 mb-4">
                Créez un CDC professionnel
              </p>
              <ul className="text-sm text-gray-600 space-y-2 text-left">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
                  Assistant guidé
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
                  Export Markdown
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
                  Vers module Odoo
                </li>
              </ul>
            </button>

            <button
              onClick={() => setAppMode('create')}
              className="group bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 hover:border-blue-500 hover:shadow-2xl transition-all"
            >
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="text-white" size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                Créer un Module
              </h2>
              <p className="text-gray-600 mb-4">
                Créez un module Odoo (v17/v18/v19) à partir de zéro
              </p>
              <ul className="text-sm text-gray-600 space-y-2 text-left">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  Import de cahier des charges
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  Modèles pré-configurés
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  Aperçu en temps réel
                </li>
              </ul>
            </button>

            <button
              onClick={() => setImportModalOpen(true)}
              className="group bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 hover:border-purple-500 hover:shadow-2xl transition-all"
            >
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Edit className="text-white" size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                Éditer un Module
              </h2>
              <p className="text-gray-600 mb-4">
                Importez et modifiez un module existant
              </p>
              <ul className="text-sm text-gray-600 space-y-2 text-left">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                  Import de module ZIP
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                  Édition visuelle
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                  Préservation du code
                </li>
              </ul>
            </button>

            <button
              onClick={() => setAppMode('migrate')}
              className="group bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 hover:border-green-500 hover:shadow-2xl transition-all"
            >
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ArrowRight className="text-white" size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">
                Migrer un Module
              </h2>
              <p className="text-gray-600 mb-4">
                Migrez vers Odoo v17/v18/v19
              </p>
              <ul className="text-sm text-gray-600 space-y-2 text-left">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  Support de v8 à v19
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  Corrections automatiques
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  Rapport détaillé
                </li>
              </ul>
            </button>

            <button
              onClick={() => setAppMode('knowledge')}
              className="group bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 hover:border-cyan-500 hover:shadow-2xl transition-all"
            >
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Library className="text-white" size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-cyan-600 transition-colors">
                Base de Connaissances
              </h2>
              <p className="text-gray-600 mb-4">
                Documentation et guides
              </p>
              <ul className="text-sm text-gray-600 space-y-2 text-left">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></div>
                  Tutoriels détaillés
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></div>
                  Articles techniques
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></div>
                  Recherche avancée
                </li>
              </ul>
            </button>

            {user && (
              <button
                onClick={() => setLibraryModalOpen(true)}
                className="group bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 hover:border-pink-500 hover:shadow-2xl transition-all"
              >
                <div className="mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Package className="text-white" size={32} />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-pink-600 transition-colors">
                  Ma Bibliothèque
                </h2>
                <p className="text-gray-600 mb-4">
                  Gérez vos modules importés
                </p>
                <ul className="text-sm text-gray-600 space-y-2 text-left">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-pink-500 rounded-full"></div>
                    Visualiser et tester
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-pink-500 rounded-full"></div>
                    Organiser par tags
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-pink-500 rounded-full"></div>
                    Exporter facilement
                  </li>
                </ul>
              </button>
            )}

            <button
              onClick={() => {
                if (currentSpec) {
                  setAppMode('simulator');
                } else {
                  alert('Créez ou chargez un module d\'abord');
                }
              }}
              className="group bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 hover:border-teal-500 hover:shadow-2xl transition-all"
            >
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <TestTube className="text-white" size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-teal-600 transition-colors">
                Simulateur de Test
              </h2>
              <p className="text-gray-600 mb-4">
                Testez votre module en profondeur
              </p>
              <ul className="text-sm text-gray-600 space-y-2 text-left">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                  Détection de version
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                  Audit statique intelligent
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                  Correctifs automatiques
                </li>
              </ul>
            </button>
          </div>
        ) : appMode === 'cdc' ? (
          <CDCListModal onClose={() => setAppMode('home')} />
        ) : appMode === 'migrate' ? (
          <ModuleMigration />
        ) : appMode === 'knowledge' ? (
          <KnowledgeBase />
        ) : appMode === 'simulator' && currentSpec ? (
          <ModuleTestSimulator
            projectId={currentProjectId}
            spec={currentSpec}
            onSpecUpdate={(updatedSpec) => {
              setCurrentSpec(updatedSpec);
              setExtractedSpec(updatedSpec);
              handleGenerate(updatedSpec);
            }}
          />
        ) : (appMode === 'create' || appMode === 'edit') && !generatedFiles ? (
          <div className="space-y-6">
            <div className="flex gap-4 bg-white rounded-lg shadow-sm border border-gray-200 p-2">
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'upload'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <UploadIcon size={18} />
                Importer un Document
              </button>
              <button
                onClick={handleManualEntry}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'form'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Code2 size={18} />
                Saisie Manuelle
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
              {activeTab === 'upload' ? (
                <>
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <UploadIcon className="text-blue-600" size={24} />
                      <h2 className="text-xl font-bold text-gray-900">
                        Importer votre Cahier des Charges
                      </h2>
                    </div>
                    <p className="text-gray-600">
                      Uploadez votre cahier des charges en PDF, Word ou TXT pour le remplir automatiquement
                    </p>
                  </div>
                  <DocumentUploader onSpecificationExtracted={handleSpecificationExtracted} />
                </>
              ) : (
                <>
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <Code2 className="text-blue-600" size={24} />
                      <h2 className="text-xl font-bold text-gray-900">
                        Cahier des Charges
                      </h2>
                    </div>
                    <p className="text-gray-600">
                      {extractedSpec
                        ? 'Vérifiez et modifiez les informations extraites ci-dessous'
                        : 'Remplissez les informations ci-dessous pour générer votre module Odoo'}
                    </p>
                    {extractedSpec && (
                      <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <p className="text-sm text-amber-800">
                          <strong>Important:</strong> L'extraction automatique peut ne pas être parfaite.
                          Vérifiez attentivement tous les champs, modifiez les informations si nécessaire,
                          et ajoutez les détails manquants avant de générer le module.
                        </p>
                      </div>
                    )}
                  </div>
                  <ModuleForm onGenerate={handleGenerate} initialSpec={extractedSpec} isEditMode={isEditMode} />
                </>
              )}
            </div>
          </div>
        ) : (appMode === 'create' || appMode === 'edit') && generatedFiles ? (
          <div className="space-y-6">
            <div className="flex gap-4 bg-white rounded-lg shadow-sm border border-gray-200 p-2">
              <button
                onClick={() => setActiveTab('form')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'form'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Code2 size={18} />
                Cahier des Charges
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'preview'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Eye size={18} />
                Prévisualisation
              </button>
            </div>

            <div className="min-h-[600px]">
              {activeTab === 'form' ? (
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
                  <ModuleForm onGenerate={handleGenerate} initialSpec={extractedSpec} isEditMode={isEditMode} />
                </div>
              ) : (
                currentSpec && (
                  <PreviewPanel
                    files={generatedFiles}
                    moduleName={currentSpec.technicalName}
                    spec={currentSpec}
                  />
                )
              )}
            </div>

            {importWarnings.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-900 mb-2">Import Warnings:</h3>
                <ul className="text-sm text-yellow-800 space-y-1">
                  {importWarnings.map((warning, index) => (
                    <li key={index}>• {warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </main>

      <footer className="mt-12 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">À propos</h3>
                <p className="text-gray-600">
                  Cet outil génère automatiquement la structure complète d'un module Odoo EE (v17/v18/v19)
                  avec tous les fichiers nécessaires.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Fonctionnalités</h3>
                <ul className="text-gray-600 space-y-1">
                  <li>• Génération de modèles et champs</li>
                  <li>• Création de vues (form, tree, search)</li>
                  <li>• Configuration de sécurité</li>
                  <li>• Structure de menus</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Format</h3>
                <ul className="text-gray-600 space-y-1">
                  <li>• Compatible Odoo EE v17/v18/v19</li>
                  <li>• Structure de fichiers standard</li>
                  <li>• Best practices Odoo</li>
                  <li>• Prêt pour l'installation</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <ProjectsModal
        isOpen={projectsModalOpen}
        onClose={() => setProjectsModalOpen(false)}
        onLoadProject={handleLoadProject}
      />
      <TemplatesModal
        isOpen={templatesModalOpen}
        onClose={() => setTemplatesModalOpen(false)}
        onSelectTemplate={handleLoadFromTemplate}
      />
      {importModalOpen && (
        <ModuleImporter
          onImportComplete={handleImportComplete}
          onCancel={() => setImportModalOpen(false)}
          onSaveToLibrary={handleLibrarySaveComplete}
        />
      )}
      {libraryModalOpen && (
        <ModuleLibrary
          onClose={() => setLibraryModalOpen(false)}
          onImportNew={() => {
            setLibraryModalOpen(false);
            setImportModalOpen(true);
          }}
          onEditModule={handleEditModuleFromLibrary}
        />
      )}
      {cdcModalOpen && (
        <CDCListModal
          onClose={() => setCdcModalOpen(false)}
        />
      )}
      <UserProfile
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
      <RoleManagement
        isOpen={roleManagementModalOpen}
        onClose={() => setRoleManagementModalOpen(false)}
      />
      {versionHistoryOpen && currentProjectId && currentSpec && (
        <VersionHistory
          projectId={currentProjectId}
          currentSpec={currentSpec}
          onClose={() => setVersionHistoryOpen(false)}
          onRestore={handleVersionRestore}
          onCompare={handleVersionCompare}
        />
      )}
      {versionComparisonOpen && compareVersions && (
        <VersionComparison
          version1={compareVersions.v1}
          version2={compareVersions.v2}
          onClose={() => setVersionComparisonOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
