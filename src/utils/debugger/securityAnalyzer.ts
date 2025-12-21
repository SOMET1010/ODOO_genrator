import { OdooModuleSpec } from '../../types/odoo';
import { DebugIssue } from './types';

export function analyzeSecurity(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  if (spec.security.groups.length === 0) {
    issues.push({
      severity: 'warning',
      category: 'security',
      title: 'Aucun groupe de sécurité défini',
      description: 'Il est recommandé de définir des groupes pour contrôler l\'accès',
      suggestion: 'Ajoutez au moins un groupe User et un groupe Manager',
      autoFixable: false
    });
  }

  if (spec.security.rules.length === 0) {
    issues.push({
      severity: 'error',
      category: 'security',
      title: 'Aucune règle d\'accès définie',
      description: 'Les modèles sont inaccessibles sans règles d\'accès (ir.model.access)',
      suggestion: 'Ajoutez des règles d\'accès pour chaque modèle',
      autoFixable: true,
      fixDescription: 'Générer automatiquement des règles d\'accès de base'
    });
  } else {
    const modelsWithRules = new Set(spec.security.rules.map(r => r.model));
    spec.models.forEach(model => {
      if (!modelsWithRules.has(model.tableName)) {
        issues.push({
          severity: 'error',
          category: 'security',
          title: `Modèle ${model.name} sans règle d'accès`,
          description: 'Le modèle n\'a pas de règle d\'accès définie',
          location: model.name,
          suggestion: 'Ajoutez une règle d\'accès pour ce modèle',
          autoFixable: true,
          fixDescription: 'Générer automatiquement une règle d\'accès'
        });
      }
    });
  }

  if (spec.security.recordRules.length === 0) {
    issues.push({
      severity: 'suggestion',
      category: 'security',
      title: 'Aucune règle d\'enregistrement (RLS)',
      description: 'Les règles d\'enregistrement permettent un contrôle d\'accès au niveau des données',
      suggestion: 'Considérez ajouter des règles d\'enregistrement si nécessaire',
      autoFixable: false
    });
  }
}
