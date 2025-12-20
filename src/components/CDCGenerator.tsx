import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Save,
  Download,
  Eye,
  FileText,
  CheckCircle,
  Circle
} from 'lucide-react';
import { CDCData, CDC_SECTIONS, CDCFormSection } from '../types/cdc';
import { generateCDCMarkdown, downloadMarkdown, slugify, calculateCompletionPercentage } from '../utils/cdcGenerator';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const INITIAL_DATA: CDCData = {
  odoo_version: '19.0',
  project_name: 'Plateforme Odoo EE',
  client_name: 'ANSUT',
  owner_direction: 'DTDI',
  context: 'Modernisation et unification des processus métier via Odoo EE.',
  business_issues: 'Réduction des tâches manuelles\nTraçabilité des opérations\nAmélioration du pilotage',
  current_limits: 'Systèmes hétérogènes, peu intégrés, reporting manuel, manque de traçabilité.',
  main_objective: 'Mettre en place une plateforme intégrée Odoo EE pour digitaliser les processus ciblés.',
  specific_objectives: 'Digitaliser les processus clés\nFiabiliser les données\nOffrir des tableaux de bord temps réel',
  kpi_list: 'Réduction du temps de traitement\nTaux d\'adoption utilisateur\nRéduction des erreurs de saisie',
  standard_modules: 'base\ncontacts\nmail\nproject\naccount',
  custom_modules: 'dge_inclusion_core\ndge_marketplace\ndge_api_rest',
  business_processes: 'Gestion des demandes\nValidation et workflows\nFacturation\nSuivi des projets',
  user_roles: 'Administrateur système\nUtilisateur métier\nManager\nSuperviseur',
  hosting_type: 'Cloud privé souverain',
  env_production: 'Cluster Odoo EE sécurisé, HA, sauvegardes quotidiennes.',
  env_recette: 'Instance dédiée pour tests fonctionnels et UAT.',
  env_dev: 'Environnement de développement isolé pour les intégrateurs.',
  integrations: 'Interopérabilité avec ERP Finances\nConnexion aux référentiels d\'identité\nIntégration avec système de reporting BI.',
  compliance: 'Respect des lois ivoiriennes sur la protection des données\nConformité aux politiques de sécurité de l\'État.',
  concurrent_users: '50-100',
  data_volume: 'Plusieurs centaines de milliers d\'enregistrements',
  response_time: '< 3 secondes dans 95% des cas',
  maintenance_windows: 'Soirs et week-ends, hors heures de bureau',
  data_sources: 'Fichiers Excel\nAncien ERP\nBases Access ou autres applications métiers',
  reporting_needs: 'Suivi des demandes\nTableaux de bord par direction\nSynthèse pour la Direction Générale',
  direction_kpis: 'Volume de dossiers traités\nDélai moyen de traitement\nTaux de rejet ou de correction',
  sponsor: 'Directeur Général',
  moa: 'Direction porteuse (ex: DTDI)',
  moe: 'Direction des Systèmes d\'Information',
  integrator: 'À définir',
  methodology: 'Approche hybride : ateliers agiles + jalons de validation formels',
  planning: 'Phase 1 : Cadrage et conception\nPhase 2 : Développement & configuration\nPhase 3 : Tests & recette\nPhase 4 : Mise en production & accompagnement',
  acceptance_criteria: 'Fonctionnalités conformes au cahier des charges\nTests de recette validés\nPerformance conforme aux exigences\nDocumentation fournie',
  training: 'Sessions de formation par profil\nSupports de formation et guides utilisateurs\nSession de transfert de compétences admin/technique',
  support: 'Support N1/N2 organisé\nProcédure de gestion des incidents\nEngagements de temps de réponse',
  version: '1.0',
  status: 'draft'
};

interface CDCGeneratorProps {
  onClose: () => void;
  editingDoc?: any;
}

export default function CDCGenerator({ onClose, editingDoc }: CDCGeneratorProps) {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<CDCData>(editingDoc?.data || INITIAL_DATA);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const savedData = localStorage.getItem('cdc_draft');
    if (savedData && !editingDoc) {
      try {
        const parsed = JSON.parse(savedData);
        setFormData(parsed);
      } catch (e) {
        console.error('Error loading draft:', e);
      }
    }
  }, [editingDoc]);

  useEffect(() => {
    if (!editingDoc) {
      localStorage.setItem('cdc_draft', JSON.stringify(formData));
    }
  }, [formData, editingDoc]);

  const currentSection = CDC_SECTIONS[currentStep - 1];
  const completionPercentage = calculateCompletionPercentage(formData);

  const handleFieldChange = (fieldName: keyof CDCData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleNext = () => {
    if (currentStep < CDC_SECTIONS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async () => {
    if (!user) {
      setSaveMessage('Vous devez être connecté pour sauvegarder');
      setTimeout(() => setSaveMessage(''), 3000);
      return;
    }

    setSaving(true);
    try {
      const docData = {
        user_id: user.id,
        project_name: formData.project_name,
        client_name: formData.client_name,
        owner_direction: formData.owner_direction,
        version: formData.version || '1.0',
        status: formData.status || 'draft',
        data: formData
      };

      if (editingDoc?.id) {
        const { error } = await supabase
          .from('specifications_docs')
          .update(docData)
          .eq('id', editingDoc.id);

        if (error) throw error;
        setSaveMessage('Document mis à jour avec succès');
      } else {
        const { error } = await supabase
          .from('specifications_docs')
          .insert([docData]);

        if (error) throw error;
        setSaveMessage('Document sauvegardé avec succès');
        localStorage.removeItem('cdc_draft');
      }

      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error('Error saving CDC:', error);
      setSaveMessage('Erreur lors de la sauvegarde');
      setTimeout(() => setSaveMessage(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const markdown = generateCDCMarkdown(formData);
    const filename = `cdc_odoo19_${slugify(formData.project_name)}.md`;
    downloadMarkdown(markdown, filename);
  };

  const renderField = (field: any) => {
    const value = formData[field.name] || '';

    if (field.type === 'select') {
      return (
        <div key={field.name} className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {field.label}
            {field.helpText && (
              <span className="text-gray-500 text-xs ml-2">({field.helpText})</span>
            )}
          </label>
          <select
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            {field.options?.map((option: any) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (field.type === 'textarea' || field.type === 'multiline') {
      return (
        <div key={field.name} className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {field.label}
            {field.helpText && (
              <span className="text-gray-500 text-xs ml-2">({field.helpText})</span>
            )}
          </label>
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            rows={field.rows || 4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>
      );
    }

    return (
      <div key={field.name} className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {field.label}
          {field.helpText && (
            <span className="text-gray-500 text-xs ml-2">({field.helpText})</span>
          )}
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => handleFieldChange(field.name, e.target.value)}
          placeholder={field.placeholder}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    );
  };

  if (showPreview) {
    const markdown = generateCDCMarkdown(formData);
    return (
      <div className="fixed inset-0 bg-white z-50 overflow-auto">
        <div className="max-w-5xl mx-auto p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Aperçu du Cahier des Charges</h2>
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Télécharger .md
              </button>
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Fermer
              </button>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-8">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {markdown}
            </pre>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Générateur de Cahier des Charges
              </h2>
              <p className="text-gray-600 mt-1">Odoo Enterprise (v17 / v18 / v19)</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
            >
              ×
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Étape {currentStep} sur {CDC_SECTIONS.length}</span>
                <span className="font-semibold text-blue-600">{completionPercentage}% complété</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / CDC_SECTIONS.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-64 bg-gray-50 border-r border-gray-200 overflow-y-auto p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Navigation</h3>
            {CDC_SECTIONS.map((section, index) => (
              <button
                key={section.id}
                onClick={() => setCurrentStep(section.id)}
                className={`w-full text-left px-3 py-2 rounded-lg mb-1 text-sm transition-colors ${
                  currentStep === section.id
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-gray-200 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  {currentStep === section.id ? (
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span className="truncate">{section.title}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-8">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {currentSection.title}
              </h3>
              <p className="text-gray-600">{currentSection.description}</p>
            </div>

            <div className="space-y-6">
              {currentSection.fields.map(renderField)}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Précédent
              </button>
              <button
                onClick={handleNext}
                disabled={currentStep === CDC_SECTIONS.length}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Suivant
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              {saveMessage && (
                <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">
                  {saveMessage}
                </span>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </button>
              <button
                onClick={() => setShowPreview(true)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Aperçu
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Exporter
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
