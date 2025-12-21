import { OdooModuleSpec } from '../../types/odoo';
import { DebugIssue } from './types';

export function analyzeCompatibility(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  const deprecatedModules = ['product', 'account_accountant'];
  spec.depends.forEach(dep => {
    if (deprecatedModules.includes(dep)) {
      issues.push({
        severity: 'warning',
        category: 'compatibility',
        title: `Dépendance potentiellement obsolète: ${dep}`,
        description: 'Ce module peut avoir été remplacé ou déprécié dans Odoo 19',
        suggestion: 'Vérifiez la documentation Odoo 19 pour les alternatives',
        autoFixable: false
      });
    }
  });

  spec.models.forEach(model => {
    if (!model.tableName.includes('.')) {
      issues.push({
        severity: 'error',
        category: 'naming',
        title: `Nom de modèle invalide: ${model.tableName}`,
        description: 'Les noms de modèles doivent contenir un point (ex: module.model)',
        location: model.name,
        autoFixable: false
      });
    }
  });
}
