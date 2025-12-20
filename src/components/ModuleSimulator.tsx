import React, { useState, useEffect } from 'react';
import { X, RotateCcw, Info } from 'lucide-react';
import { OdooModuleSpec, OdooModel, OdooView, GeneratedFile } from '../types/odoo';
import { SimulatorDataStore } from '../utils/simulatorDataStore';
import { extractViewsFromFiles } from '../utils/viewParser';
import SimulatorNavigation from './simulator/SimulatorNavigation';
import SimulatorListView from './simulator/SimulatorListView';
import SimulatorFormView from './simulator/SimulatorFormView';

interface ModuleSimulatorProps {
  spec: OdooModuleSpec;
  files?: GeneratedFile[];
  onClose: () => void;
}

type ViewMode = 'list' | 'form';

export default function ModuleSimulator({ spec, files, onClose }: ModuleSimulatorProps) {
  const [dataStore, setDataStore] = useState<SimulatorDataStore>(() => new SimulatorDataStore(spec));
  const [currentModel, setCurrentModel] = useState<OdooModel | null>(
    spec.models.length > 0 ? spec.models[0] : null
  );
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingRecordId, setEditingRecordId] = useState<number | undefined>(undefined);
  const [showInfo, setShowInfo] = useState(false);
  const [views, setViews] = useState<Record<string, OdooView[]>>({});

  useEffect(() => {
    setDataStore(new SimulatorDataStore(spec));
    setCurrentModel(spec.models.length > 0 ? spec.models[0] : null);
    setViewMode('list');
    setEditingRecordId(undefined);
    setShowInfo(false);

    if (files && files.length > 0) {
      const extractedViews = extractViewsFromFiles(files);
      setViews(extractedViews);
    } else {
      setViews(spec.views || {});
    }
  }, [spec.technicalName, spec.version, spec.models.length, files]);

  const handleReset = () => {
    if (confirm('Êtes-vous sûr de vouloir réinitialiser toutes les données de test ?')) {
      dataStore.reset();
      setDataStore(new SimulatorDataStore(spec));
      setViewMode('list');
      setEditingRecordId(undefined);
    }
  };

  const handleSelectModel = (model: OdooModel) => {
    setCurrentModel(model);
    setViewMode('list');
    setEditingRecordId(undefined);
  };

  const handleEdit = (recordId: number) => {
    setEditingRecordId(recordId);
    setViewMode('form');
  };

  const handleCreate = () => {
    setEditingRecordId(undefined);
    setViewMode('form');
  };

  const handleSave = () => {
    setViewMode('list');
    setEditingRecordId(undefined);
  };

  const handleCancel = () => {
    setViewMode('list');
    setEditingRecordId(undefined);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-100 rounded-lg shadow-2xl w-full h-full max-w-7xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-2xl font-bold">Simulateur de Module Odoo</h1>
            <p className="text-blue-100 text-sm mt-1">{spec.name} - v{spec.version}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="p-2 hover:bg-blue-800 rounded-lg transition-colors"
              title="Informations"
            >
              <Info size={20} />
            </button>
            <button
              onClick={handleReset}
              className="p-2 hover:bg-blue-800 rounded-lg transition-colors"
              title="Réinitialiser les données"
            >
              <RotateCcw size={20} />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-blue-800 rounded-lg transition-colors"
              title="Fermer"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {showInfo && (
          <div className="bg-blue-50 border-b border-blue-200 px-6 py-4 flex-shrink-0">
            <h3 className="font-semibold text-blue-900 mb-2">À propos du simulateur</h3>
            <div className="text-sm text-blue-800 space-y-1">
              <p>
                <strong>Module:</strong> {spec.summary}
              </p>
              <p>
                <strong>Modèles:</strong> {spec.models.length} modèle(s) défini(s)
              </p>
              <p>
                <strong>Menus:</strong> {spec.menus.length} menu(s) configuré(s)
              </p>
              <p className="mt-2 text-xs text-blue-600">
                Ce simulateur vous permet de tester les fonctionnalités de votre module sans avoir
                besoin d'un serveur Odoo. Les données sont stockées en mémoire et sont réinitialisées
                à chaque session.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          <SimulatorNavigation
            menus={spec.menus}
            models={spec.models}
            onSelectModel={handleSelectModel}
            currentModel={currentModel}
          />

          <div className="flex-1 p-4 overflow-hidden">
            {!currentModel ? (
              <div className="h-full flex items-center justify-center bg-white rounded-lg shadow">
                <div className="text-center text-gray-500">
                  <p className="text-lg font-medium">Aucun modèle sélectionné</p>
                  <p className="text-sm mt-2">
                    Sélectionnez un modèle dans le menu de navigation pour commencer
                  </p>
                </div>
              </div>
            ) : viewMode === 'list' ? (
              <SimulatorListView
                model={currentModel}
                dataStore={dataStore}
                onEdit={handleEdit}
                onCreate={handleCreate}
                view={views[currentModel.name]?.find(v => v.type === 'tree')}
              />
            ) : (
              <SimulatorFormView
                model={currentModel}
                recordId={editingRecordId}
                dataStore={dataStore}
                onSave={handleSave}
                onCancel={handleCancel}
                view={views[currentModel.name]?.find(v => v.type === 'form')}
              />
            )}
          </div>
        </div>

        <div className="bg-gray-800 text-white px-6 py-2 flex items-center justify-between text-xs flex-shrink-0">
          <div>
            Simulateur Odoo - Mode Test | Données en mémoire
          </div>
          <div className="flex items-center gap-4">
            <span>Modèle actuel: {currentModel?.name || 'Aucun'}</span>
            <span>Vue: {viewMode === 'list' ? 'Liste' : 'Formulaire'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
