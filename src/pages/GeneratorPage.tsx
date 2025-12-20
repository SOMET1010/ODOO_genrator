import React, { useState } from 'react';
import {
  Upload,
  Code2,
  Eye,
  Save,
  FolderOpen,
  FileText,
  Plus,
  ArrowLeft,
  GitBranch,
  Library,
} from 'lucide-react';
import ModuleForm from '../components/ModuleForm';
import PreviewPanel from '../components/PreviewPanel';
import DocumentUploader from '../components/DocumentUploader';
import ProjectsModal from '../components/ProjectsModal';
import TemplatesModal from '../components/TemplatesModal';
import { ModuleImporter } from '../components/ModuleImporter';
import ModuleLibrary from '../components/ModuleLibrary';
import VersionHistory from '../components/VersionHistory';
import VersionComparison from '../components/VersionComparison';
import { useModule } from '../contexts/ModuleContext';
import { useUI } from '../contexts/UIContext';
import { useAuth } from '../contexts/AuthContext';
import { useModuleGeneration } from '../hooks/useModuleGeneration';
import { useProjectManagement } from '../hooks/useProjectManagement';
import { useSpecExtraction } from '../hooks/useSpecExtraction';
import { useFilePreservation } from '../hooks/useFilePreservation';
import { OdooModuleSpec } from '../types/odoo';
import { ErrorDisplay } from '../components/common/ErrorDisplay';

type TabMode = 'upload' | 'form' | 'preview';

export function GeneratorPage() {
  const [activeTab, setActiveTab] = useState<TabMode>('upload');
  const { user } = useAuth();
  const { setAppMode } = useUI();

  const {
    currentSpec,
    extractedSpec,
    generatedFiles,
    setCurrentSpec,
    setExtractedSpec,
  } = useModule();

  const {
    projectsModalOpen,
    templatesModalOpen,
    importModalOpen,
    libraryModalOpen,
    versionHistoryOpen,
    versionComparisonOpen,
    setProjectsModalOpen,
    setTemplatesModalOpen,
    setImportModalOpen,
    setLibraryModalOpen,
    setAuthModalOpen,
    setVersionHistoryOpen,
    setVersionComparisonOpen,
  } = useUI();

  const { generate, generateWithPreservation, generating, error: generationError } =
    useModuleGeneration();
  const { saveProject, updateProject, loadProject, saving, error: projectError } =
    useProjectManagement();
  const { extractFromFile, extracting, error: extractionError } = useSpecExtraction();
  const { getAllCustomFiles } = useFilePreservation();

  const handleGenerate = async (spec: OdooModuleSpec) => {
    const customFiles = getAllCustomFiles();

    if (customFiles.size > 0) {
      await generateWithPreservation(spec, customFiles);
    } else {
      await generate(spec);
    }

    setCurrentSpec(spec);
    setActiveTab('preview');
  };

  const handleReset = () => {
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

  const handleFileUpload = async (file: File) => {
    await extractFromFile(file);
  };

  const handleLoadFromTemplate = (spec: OdooModuleSpec) => {
    setExtractedSpec(spec);
    setCurrentSpec(spec);
    setActiveTab('form');
    setTemplatesModalOpen(false);
  };

  const handleLoadProjectFromModal = async (projectId: string) => {
    await loadProject(projectId);
    setActiveTab('form');
    setProjectsModalOpen(false);
  };

  const handleSaveProject = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    if (!currentSpec) {
      return;
    }

    const customFiles = getAllCustomFiles();
    await saveProject(currentSpec, customFiles);
  };

  const error = generationError || projectError || extractionError;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLibraryModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-all shadow-lg"
            >
              <Library className="w-4 h-4" />
              Module Library
            </button>
            <button
              onClick={() => setImportModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-all shadow-lg"
            >
              <Upload className="w-4 h-4" />
              Import Module
            </button>
            <button
              onClick={() => setTemplatesModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-all shadow-lg"
            >
              <FileText className="w-4 h-4" />
              Templates
            </button>
            <button
              onClick={() => setProjectsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-all shadow-lg"
            >
              <FolderOpen className="w-4 h-4" />
              My Projects
            </button>
            {currentSpec && (
              <>
                <button
                  onClick={handleSaveProject}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
                <button
                  onClick={() => setVersionHistoryOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-all shadow-lg"
                >
                  <GitBranch className="w-4 h-4" />
                  Versions
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorDisplay message={error} severity="error" />
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="border-b border-gray-200 bg-gray-50">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-all ${
                  activeTab === 'upload'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Upload className="w-5 h-5" />
                Upload Document
              </button>
              <button
                onClick={() => setActiveTab('form')}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-all ${
                  activeTab === 'form'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Code2 className="w-5 h-5" />
                Module Form
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                disabled={!generatedFiles}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-all ${
                  activeTab === 'preview'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                    : generatedFiles
                    ? 'text-gray-600 hover:text-gray-900'
                    : 'text-gray-400 cursor-not-allowed'
                }`}
              >
                <Eye className="w-5 h-5" />
                Preview & Export
              </button>
            </nav>
          </div>

          <div className="p-8">
            {activeTab === 'upload' && (
              <DocumentUploader
                onSpecificationExtracted={handleSpecificationExtracted}
                onManualEntry={handleManualEntry}
                onFileUpload={handleFileUpload}
                extracting={extracting}
              />
            )}

            {activeTab === 'form' && (
              <ModuleForm
                extractedSpec={extractedSpec || currentSpec}
                onGenerate={handleGenerate}
                generating={generating}
              />
            )}

            {activeTab === 'preview' && generatedFiles && (
              <PreviewPanel
                files={generatedFiles}
                spec={currentSpec!}
                onBack={() => setActiveTab('form')}
                onSave={handleSaveProject}
              />
            )}
          </div>
        </div>
      </div>

      {projectsModalOpen && (
        <ProjectsModal
          onClose={() => setProjectsModalOpen(false)}
          onLoadProject={handleLoadProjectFromModal}
        />
      )}

      {templatesModalOpen && (
        <TemplatesModal
          onClose={() => setTemplatesModalOpen(false)}
          onSelectTemplate={handleLoadFromTemplate}
        />
      )}

      {importModalOpen && (
        <ModuleImporter onClose={() => setImportModalOpen(false)} />
      )}

      {libraryModalOpen && (
        <ModuleLibrary
          onClose={() => setLibraryModalOpen(false)}
          onLoadModule={handleLoadFromTemplate}
        />
      )}

      {versionHistoryOpen && (
        <VersionHistory
          onClose={() => setVersionHistoryOpen(false)}
        />
      )}

      {versionComparisonOpen && (
        <VersionComparison
          onClose={() => setVersionComparisonOpen(false)}
        />
      )}
    </div>
  );
}

export default GeneratorPage;
