import { OdooModuleSpec } from '../../types/odoo';
import { DebugIssue } from './types';

export function analyzeStructure(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  if (spec.depends.length === 0) {
    issues.push({
      severity: 'error',
      category: 'structure',
      title: 'Aucune dépendance définie',
      description: 'Le module doit avoir au moins une dépendance (généralement "base")',
      suggestion: 'Ajoutez "base" dans les dépendances',
      autoFixable: true,
      fixDescription: 'Ajouter automatiquement la dépendance "base"'
    });
  }

  if (spec.models.length === 0) {
    issues.push({
      severity: 'critical',
      category: 'structure',
      title: 'Aucun modèle défini',
      description: 'Le module doit avoir au moins un modèle',
      autoFixable: false
    });
  }

  if (spec.menus.length === 0) {
    issues.push({
      severity: 'warning',
      category: 'best_practice',
      title: 'Aucun menu défini',
      description: 'Il est recommandé de définir au moins un menu pour accéder au module',
      suggestion: 'Ajoutez un menu principal pour faciliter la navigation',
      autoFixable: false
    });
  }

  if (spec.odooVersion !== '19.0') {
    issues.push({
      severity: 'info',
      category: 'compatibility',
      title: `Version Odoo ${spec.odooVersion}`,
      description: `Ce module est développé pour Odoo ${spec.odooVersion}. Considérez une mise à jour vers Odoo 19.0`,
      suggestion: 'Utilisez la fonction de migration pour mettre à jour vers Odoo 19.0',
      autoFixable: true,
      fixDescription: 'Migrer automatiquement vers Odoo 19.0'
    });
  }
}
