import React, { useState, useEffect } from 'react';
import { CDCData, CDC_SECTIONS } from '../types/cdc';
import { downloadMarkdown, slugify, calculateCompletionPercentage } from '../utils/cdcGenerator';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import CDCHeader from './cdc/CDCHeader';
import CDCSidebar from './cdc/CDCSidebar';
import CDCFormField from './cdc/CDCFormField';
import CDCFooter from './cdc/CDCFooter';
import CDCPreviewModal from './cdc/CDCPreviewModal';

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
    const filename = `cdc_odoo19_${slugify(formData.project_name)}.md`;
    downloadMarkdown(formData, filename);
  };

  if (showPreview) {
    return (
      <CDCPreviewModal
        formData={formData}
        onClose={() => setShowPreview(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        <CDCHeader
          currentStep={currentStep}
          totalSteps={CDC_SECTIONS.length}
          completionPercentage={completionPercentage}
          onClose={onClose}
        />

        <div className="flex flex-1 overflow-hidden">
          <CDCSidebar
            sections={CDC_SECTIONS}
            currentStep={currentStep}
            onStepChange={setCurrentStep}
          />

          <div className="flex-1 overflow-y-auto p-8">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {currentSection.title}
              </h3>
              <p className="text-gray-600">{currentSection.description}</p>
            </div>

            <div className="space-y-6">
              {currentSection.fields.map((field) => (
                <CDCFormField
                  key={field.name}
                  field={field}
                  value={formData[field.name] || ''}
                  onChange={handleFieldChange}
                />
              ))}
            </div>
          </div>
        </div>

        <CDCFooter
          currentStep={currentStep}
          totalSteps={CDC_SECTIONS.length}
          saving={saving}
          saveMessage={saveMessage}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onSave={handleSave}
          onPreview={() => setShowPreview(true)}
          onExport={handleExport}
        />
      </div>
    </div>
  );
}
