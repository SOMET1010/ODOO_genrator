import { OdooModuleSpec, OdooModel, OdooField } from '../types/odoo';
import { DebugReport, DebugIssue } from './moduleDebugger';

export interface AIsuggestion {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'optimization' | 'enhancement' | 'refactoring' | 'feature' | 'security';
  title: string;
  description: string;
  benefit: string;
  impact: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
  autoApplicable: boolean;
  code?: ModuleChanges;
}

export interface ModuleChanges {
  modelsToAdd?: OdooModel[];
  modelsToModify?: Array<{ modelName: string; changes: Partial<OdooModel> }>;
  fieldsToAdd?: Array<{ modelName: string; fields: OdooField[] }>;
  fieldsToModify?: Array<{ modelName: string; fieldName: string; changes: Partial<OdooField> }>;
  securityToAdd?: Array<{ type: 'group' | 'rule' | 'recordRule'; data: any }>;
  viewsToAdd?: Array<{ modelName: string; viewType: string; fields: string[] }>;
}

export interface AIAnalysis {
  timestamp: string;
  moduleName: string;
  suggestions: AISuggestion[];
  quickWins: AISuggestion[];
  longTermImprovements: AISuggestion[];
  similarPatterns: string[];
  bestPractices: string[];
}

export function analyzeModuleWithAI(spec: OdooModuleSpec, debugReport: DebugReport): AIAnalysis {
  const suggestions: AISuggestion[] = [];

  // Analyser les problèmes du debug report
  analyzeDebugIssues(debugReport, suggestions);

  // Suggérer des optimisations de performance
  suggestPerformanceOptimizations(spec, suggestions);

  // Suggérer des améliorations de sécurité
  suggestSecurityEnhancements(spec, suggestions);

  // Suggérer des fonctionnalités manquantes
  suggestMissingFeatures(spec, suggestions);

  // Suggérer du refactoring
  suggestRefactoring(spec, suggestions);

  // Suggérer des patterns Odoo
  suggestOdooPatterns(spec, suggestions);

  // Trier les suggestions
  const quickWins = suggestions.filter(s => s.effort === 'low' && s.priority === 'high');
  const longTermImprovements = suggestions.filter(s => s.effort === 'high' || s.impact === 'high');

  return {
    timestamp: new Date().toISOString(),
    moduleName: spec.name,
    suggestions,
    quickWins,
    longTermImprovements,
    similarPatterns: findSimilarPatterns(spec),
    bestPractices: generateBestPractices(spec)
  };
}

function analyzeDebugIssues(debugReport: DebugReport, suggestions: AISuggestion[]): void {
  // Convertir les issues critiques en suggestions
  [...debugReport.criticalIssues, ...debugReport.errors].forEach(issue => {
    if (issue.autoFixable) {
      suggestions.push({
        id: `fix-${Date.now()}-${Math.random()}`,
        priority: issue.severity === 'critical' ? 'high' : 'medium',
        category: 'optimization',
        title: `Corriger: ${issue.title}`,
        description: issue.description,
        benefit: issue.fixDescription || 'Améliore la stabilité du module',
        impact: issue.severity === 'critical' ? 'high' : 'medium',
        effort: 'low',
        autoApplicable: true
      });
    }
  });
}

function suggestPerformanceOptimizations(spec: OdooModuleSpec, suggestions: AISuggestion[]): void {
  spec.models.forEach(model => {
    // Suggérer l'ajout d'index
    const searchableFields = model.fields.filter(f =>
      ['char', 'integer', 'many2one', 'date', 'datetime'].includes(f.type) &&
      !f.index
    );

    if (searchableFields.length > 0) {
      suggestions.push({
        id: `index-${model.name}`,
        priority: 'medium',
        category: 'optimization',
        title: `Ajouter des index sur ${model.name}`,
        description: `Ajout d'index sur ${searchableFields.length} champs fréquemment recherchés`,
        benefit: 'Améliore considérablement les performances des recherches et filtres',
        impact: 'high',
        effort: 'low',
        autoApplicable: true,
        code: {
          fieldsToModify: searchableFields.map(f => ({
            modelName: model.name,
            fieldName: f.name,
            changes: { index: true }
          }))
        }
      });
    }

    // Suggérer le stockage des champs calculés
    const computedFields = model.fields.filter(f => f.compute && !f.store);
    if (computedFields.length > 0) {
      suggestions.push({
        id: `store-computed-${model.name}`,
        priority: 'medium',
        category: 'optimization',
        title: `Stocker les champs calculés de ${model.name}`,
        description: `${computedFields.length} champs calculés pourraient être stockés`,
        benefit: 'Réduit le temps de chargement en évitant les recalculs',
        impact: 'medium',
        effort: 'low',
        autoApplicable: true,
        code: {
          fieldsToModify: computedFields.map(f => ({
            modelName: model.name,
            fieldName: f.name,
            changes: { store: true }
          }))
        }
      });
    }

    // Suggérer l'optimisation des relations
    const manyToManyFields = model.fields.filter(f => f.type === 'many2many');
    if (manyToManyFields.length > 5) {
      suggestions.push({
        id: `optimize-m2m-${model.name}`,
        priority: 'low',
        category: 'optimization',
        title: `Optimiser les relations Many2many de ${model.name}`,
        description: `${manyToManyFields.length} relations Many2many peuvent ralentir les performances`,
        benefit: 'Considérez utiliser des champs computed ou lazy loading',
        impact: 'medium',
        effort: 'high',
        autoApplicable: false
      });
    }
  });
}

function suggestSecurityEnhancements(spec: OdooModuleSpec, suggestions: AISuggestion[]): void {
  // Suggérer l'ajout de groupes si manquants
  if (spec.security.groups.length === 0) {
    suggestions.push({
      id: 'add-security-groups',
      priority: 'high',
      category: 'security',
      title: 'Ajouter des groupes de sécurité',
      description: 'Créer des groupes User et Manager pour contrôler l\'accès',
      benefit: 'Améliore la sécurité et permet un contrôle d\'accès granulaire',
      impact: 'high',
      effort: 'low',
      autoApplicable: true,
      code: {
        securityToAdd: [
          {
            type: 'group',
            data: {
              id: `${spec.technicalName}.group_user`,
              name: `${spec.name} User`,
              category: spec.technicalName
            }
          },
          {
            type: 'group',
            data: {
              id: `${spec.technicalName}.group_manager`,
              name: `${spec.name} Manager`,
              category: spec.technicalName
            }
          }
        ]
      }
    });
  }

  // Suggérer des règles d'enregistrement pour la multi-société
  if (spec.security.recordRules.length === 0) {
    suggestions.push({
      id: 'add-record-rules',
      priority: 'medium',
      category: 'security',
      title: 'Ajouter des règles d\'enregistrement (RLS)',
      description: 'Implémenter des règles pour séparer les données par société',
      benefit: 'Essentiel pour les installations multi-société',
      impact: 'high',
      effort: 'medium',
      autoApplicable: true
    });
  }

  // Vérifier les modèles sans règles d'accès
  const modelsWithRules = new Set(spec.security.rules.map(r => r.model));
  spec.models.forEach(model => {
    if (!modelsWithRules.has(model.tableName)) {
      suggestions.push({
        id: `access-${model.tableName}`,
        priority: 'high',
        category: 'security',
        title: `Ajouter des règles d'accès pour ${model.name}`,
        description: 'Le modèle n\'est actuellement pas accessible',
        benefit: 'Rend le modèle accessible avec les permissions appropriées',
        impact: 'high',
        effort: 'low',
        autoApplicable: true,
        code: {
          securityToAdd: [
            {
              type: 'rule',
              data: {
                model: model.tableName,
                groups: [`${spec.technicalName}.group_user`],
                permissions: ['read']
              }
            },
            {
              type: 'rule',
              data: {
                model: model.tableName,
                groups: [`${spec.technicalName}.group_manager`],
                permissions: ['read', 'write', 'create', 'unlink']
              }
            }
          ]
        }
      });
    }
  });
}

function suggestMissingFeatures(spec: OdooModuleSpec, suggestions: AISuggestion[]): void {
  spec.models.forEach(model => {
    // Suggérer l'ajout de champs de tracking
    const hasActiveField = model.fields.some(f => f.name === 'active');
    if (!hasActiveField && !model.inherits) {
      suggestions.push({
        id: `active-${model.name}`,
        priority: 'low',
        category: 'feature',
        title: `Ajouter un champ "active" à ${model.name}`,
        description: 'Permet d\'archiver les enregistrements au lieu de les supprimer',
        benefit: 'Meilleure gestion du cycle de vie des données',
        impact: 'low',
        effort: 'low',
        autoApplicable: true,
        code: {
          fieldsToAdd: [{
            modelName: model.name,
            fields: [{
              name: 'active',
              type: 'boolean',
              label: 'Actif',
              default: 'True',
              required: false,
              readonly: false
            }]
          }]
        }
      });
    }

    // Suggérer l'ajout de champs de suivi
    const hasCreateDate = model.fields.some(f => f.name === 'create_date');
    if (!hasCreateDate && !model.inherits) {
      suggestions.push({
        id: `audit-${model.name}`,
        priority: 'low',
        category: 'feature',
        title: `Ajouter l'héritage mail.thread à ${model.name}`,
        description: 'Active le suivi des modifications et la communication',
        benefit: 'Permet de suivre l\'historique et d\'ajouter des notes',
        impact: 'medium',
        effort: 'low',
        autoApplicable: true,
        code: {
          modelsToModify: [{
            modelName: model.name,
            changes: {
              inherits: model.inherits ? `${model.inherits}, mail.thread` : 'mail.thread'
            }
          }]
        }
      });
    }

    // Suggérer l'ajout de vues manquantes
    const hasKanban = spec.views.some(v => v.model === model.name && v.type === 'kanban');
    if (!hasKanban && model.fields.some(f => f.type === 'selection')) {
      suggestions.push({
        id: `kanban-${model.name}`,
        priority: 'low',
        category: 'feature',
        title: `Ajouter une vue Kanban pour ${model.name}`,
        description: 'Interface visuelle pour gérer les enregistrements',
        benefit: 'Améliore l\'expérience utilisateur avec une interface moderne',
        impact: 'medium',
        effort: 'medium',
        autoApplicable: true
      });
    }

    // Suggérer des filtres et recherches
    const hasSearchView = spec.views.some(v => v.model === model.name && v.type === 'search');
    if (!hasSearchView) {
      suggestions.push({
        id: `search-${model.name}`,
        priority: 'medium',
        category: 'feature',
        title: `Ajouter une vue de recherche pour ${model.name}`,
        description: 'Facilite la recherche et le filtrage des données',
        benefit: 'Améliore la productivité des utilisateurs',
        impact: 'medium',
        effort: 'low',
        autoApplicable: true
      });
    }
  });
}

function suggestRefactoring(spec: OdooModuleSpec, suggestions: AISuggestion[]): void {
  spec.models.forEach(model => {
    // Suggérer la division de modèles complexes
    if (model.fields.length > 30) {
      suggestions.push({
        id: `split-${model.name}`,
        priority: 'low',
        category: 'refactoring',
        title: `Diviser le modèle ${model.name}`,
        description: `Le modèle a ${model.fields.length} champs, considérez le diviser`,
        benefit: 'Améliore la maintenabilité et les performances',
        impact: 'high',
        effort: 'high',
        autoApplicable: false
      });
    }

    // Suggérer le regroupement de champs similaires
    const groupableFields = findGroupableFields(model.fields);
    if (groupableFields.length > 0) {
      suggestions.push({
        id: `group-fields-${model.name}`,
        priority: 'low',
        category: 'refactoring',
        title: `Organiser les champs de ${model.name}`,
        description: 'Certains champs pourraient être regroupés logiquement',
        benefit: 'Améliore la lisibilité du code et des vues',
        impact: 'low',
        effort: 'low',
        autoApplicable: false
      });
    }
  });
}

function suggestOdooPatterns(spec: OdooModuleSpec, suggestions: AISuggestion[]): void {
  // Suggérer l'utilisation de modules Odoo standard
  if (!spec.depends.includes('mail')) {
    const needsMail = spec.models.some(m => m.inherits?.includes('mail.thread'));
    if (needsMail) {
      suggestions.push({
        id: 'add-mail-dependency',
        priority: 'high',
        category: 'enhancement',
        title: 'Ajouter la dépendance "mail"',
        description: 'Le module utilise des fonctionnalités de mail.thread',
        benefit: 'Assure le bon fonctionnement du suivi des messages',
        impact: 'high',
        effort: 'low',
        autoApplicable: true
      });
    }
  }

  // Suggérer l'utilisation de constraintes
  suggestions.push({
    id: 'add-constraints',
    priority: 'low',
    category: 'enhancement',
    title: 'Ajouter des contraintes de validation',
    description: 'Utiliser @api.constrains pour valider les données',
    benefit: 'Améliore l\'intégrité des données',
    impact: 'medium',
    effort: 'medium',
    autoApplicable: false
  });

  // Suggérer l'utilisation de domaines dynamiques
  suggestions.push({
    id: 'dynamic-domains',
    priority: 'low',
    category: 'enhancement',
    title: 'Utiliser des domaines dynamiques',
    description: 'Implémenter des domaines dynamiques sur les champs relationnels',
    benefit: 'Améliore l\'expérience utilisateur en filtrant les options',
    impact: 'medium',
    effort: 'medium',
    autoApplicable: false
  });
}

function findSimilarPatterns(spec: OdooModuleSpec): string[] {
  const patterns: string[] = [];

  // Détecter le pattern de workflow
  const hasStateField = spec.models.some(m =>
    m.fields.some(f => f.name === 'state' && f.type === 'selection')
  );
  if (hasStateField) {
    patterns.push('Workflow avec états (state machine pattern)');
  }

  // Détecter le pattern de hiérarchie
  const hasSelfRelation = spec.models.some(m =>
    m.fields.some(f => f.relation === m.tableName)
  );
  if (hasSelfRelation) {
    patterns.push('Hiérarchie parent-enfant');
  }

  // Détecter le pattern de documents
  const hasAttachments = spec.models.some(m =>
    m.fields.some(f => f.type === 'binary' || f.name === 'attachment_ids')
  );
  if (hasAttachments) {
    patterns.push('Gestion de documents et pièces jointes');
  }

  // Détecter le pattern de communication
  const inheritsMailThread = spec.models.some(m => m.inherits?.includes('mail.thread'));
  if (inheritsMailThread) {
    patterns.push('Communication et suivi (Chatter)');
  }

  return patterns;
}

function generateBestPractices(spec: OdooModuleSpec): string[] {
  const practices: string[] = [
    'Toujours définir des règles d\'accès (ir.model.access) pour chaque modèle',
    'Utiliser des index sur les champs fréquemment recherchés',
    'Préférer les champs computed avec store=True pour les calculs peu fréquents',
    'Documenter les méthodes Python avec des docstrings',
    'Utiliser les contraintes SQL et Python pour garantir l\'intégrité des données',
    'Implémenter des vues de recherche pour faciliter le filtrage',
    'Utiliser mail.thread pour le suivi des modifications importantes',
    'Définir des traductions pour tous les textes visibles',
    'Tester le module en mode multi-société si applicable',
    'Versionner correctement le module (semantic versioning)'
  ];

  return practices;
}

function findGroupableFields(fields: OdooField[]): string[][] {
  const groups: string[][] = [];

  // Grouper par préfixe commun
  const prefixes = new Map<string, string[]>();
  fields.forEach(field => {
    const parts = field.name.split('_');
    if (parts.length > 1) {
      const prefix = parts[0];
      if (!prefixes.has(prefix)) {
        prefixes.set(prefix, []);
      }
      prefixes.get(prefix)!.push(field.name);
    }
  });

  prefixes.forEach((fieldNames, prefix) => {
    if (fieldNames.length >= 3) {
      groups.push(fieldNames);
    }
  });

  return groups;
}

export function applyAISuggestion(spec: OdooModuleSpec, suggestion: AISuggestion): OdooModuleSpec {
  if (!suggestion.autoApplicable || !suggestion.code) {
    return spec;
  }

  const newSpec = JSON.parse(JSON.stringify(spec)) as OdooModuleSpec;
  const changes = suggestion.code;

  // Appliquer les modifications de modèles
  if (changes.modelsToModify) {
    changes.modelsToModify.forEach(({ modelName, changes }) => {
      const model = newSpec.models.find(m => m.name === modelName);
      if (model) {
        Object.assign(model, changes);
      }
    });
  }

  // Ajouter des champs
  if (changes.fieldsToAdd) {
    changes.fieldsToAdd.forEach(({ modelName, fields }) => {
      const model = newSpec.models.find(m => m.name === modelName);
      if (model) {
        model.fields.push(...fields);
      }
    });
  }

  // Modifier des champs
  if (changes.fieldsToModify) {
    changes.fieldsToModify.forEach(({ modelName, fieldName, changes }) => {
      const model = newSpec.models.find(m => m.name === modelName);
      if (model) {
        const field = model.fields.find(f => f.name === fieldName);
        if (field) {
          Object.assign(field, changes);
        }
      }
    });
  }

  // Ajouter des éléments de sécurité
  if (changes.securityToAdd) {
    changes.securityToAdd.forEach(({ type, data }) => {
      if (type === 'group') {
        newSpec.security.groups.push(data);
      } else if (type === 'rule') {
        newSpec.security.rules.push(data);
      } else if (type === 'recordRule') {
        newSpec.security.recordRules.push(data);
      }
    });
  }

  return newSpec;
}
