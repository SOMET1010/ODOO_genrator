import React, { useState, useEffect } from 'react';
import { Edit3 } from 'lucide-react';
import { OdooModuleSpec } from '../types/odoo';
import { validateModuleSpec, ValidationError } from '../utils/validation';
import ValidationErrors from './ValidationErrors';
import BasicInfoSection from './forms/sections/BasicInfoSection';
import ModelsSection from './forms/sections/ModelsSection';
import MenusSection from './forms/sections/MenusSection';
import SecuritySection from './forms/sections/SecuritySection';
import { defaultSpec } from './forms/utils/defaultSpec';
import { normalizeTechnicalName } from './forms/utils/formHelpers';

interface ModuleFormProps {
  onGenerate: (spec: OdooModuleSpec) => void;
  initialSpec?: OdooModuleSpec | null;
  isEditMode?: boolean;
}

export default function ModuleForm({ onGenerate, initialSpec, isEditMode = false }: ModuleFormProps) {
  const [spec, setSpec] = useState<OdooModuleSpec>(() => {
    const initial = initialSpec || defaultSpec;
    if (initial.models.length === 0) {
      return {
        ...initial,
        models: [{
          name: 'custom_model',
          description: 'Modèle Personnalisé',
          tableName: 'x_custom_model',
          fields: [
            { name: 'name', label: 'Nom', type: 'char', required: true }
          ]
        }]
      };
    }
    return initial;
  });
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    models: true,
    menus: true,
    security: true
  });

  useEffect(() => {
    if (initialSpec) {
      const specWithModels = initialSpec.models.length === 0
        ? {
            ...initialSpec,
            models: [{
              name: 'custom_model',
              description: 'Modèle Personnalisé',
              tableName: 'x_custom_model',
              fields: [
                { name: 'name', label: 'Nom', type: 'char', required: true }
              ]
            }]
          }
        : initialSpec;
      setSpec(specWithModels);
    }
  }, [initialSpec]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (spec.models.length === 0) {
      setValidationErrors([{ field: 'models', message: 'Au moins un modèle est requis' }]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const normalizedSpec = {
      ...spec,
      technicalName: normalizeTechnicalName(spec.technicalName),
      models: spec.models
        .filter(model => model.fields.length > 0)
        .map(model => ({
          ...model,
          name: normalizeTechnicalName(model.name),
          tableName: normalizeTechnicalName(model.tableName),
          fields: model.fields.map(field => ({
            ...field,
            name: normalizeTechnicalName(field.name)
          }))
        }))
    };

    if (normalizedSpec.models.length === 0) {
      setValidationErrors([{ field: 'models', message: 'Au moins un modèle avec des champs est requis' }]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSpec(normalizedSpec);

    const errors = validateModuleSpec(normalizedSpec);
    if (errors.length > 0) {
      setValidationErrors(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setValidationErrors([]);
    onGenerate(normalizedSpec);
  };

  return (
    <>
      <ValidationErrors
        errors={validationErrors}
        onClose={() => setValidationErrors([])}
      />
      {isEditMode && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
          <Edit3 className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-900">Editing Mode</p>
            <p className="text-sm text-blue-700">
              You are editing an existing module. Custom code will be preserved when regenerating.
            </p>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <BasicInfoSection
          spec={spec}
          isExpanded={expandedSections.basic}
          onToggle={() => toggleSection('basic')}
          onChange={setSpec}
        />

        <ModelsSection
          spec={spec}
          isExpanded={expandedSections.models}
          onToggle={() => toggleSection('models')}
          onChange={setSpec}
        />

        <MenusSection
          spec={spec}
          isExpanded={expandedSections.menus}
          onToggle={() => toggleSection('menus')}
          onChange={setSpec}
        />

        <SecuritySection
          spec={spec}
          isExpanded={expandedSections.security}
          onToggle={() => toggleSection('security')}
          onChange={setSpec}
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all"
          >
            {isEditMode ? 'Regenerate Module' : 'Générer le Module'}
          </button>
        </div>
      </form>
    </>
  );
}
