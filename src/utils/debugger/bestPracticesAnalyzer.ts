import { OdooModuleSpec } from '../../types/odoo';
import { DebugIssue } from './types';

export function analyzeBestPractices(spec: OdooModuleSpec, files: Record<string, string>, issues: DebugIssue[]): void {
  if (!spec.description || spec.description.trim().length < 50) {
    issues.push({
      severity: 'suggestion',
      category: 'best_practice',
      title: 'Description insuffisante',
      description: 'Une description détaillée aide les utilisateurs à comprendre le module',
      suggestion: 'Ajoutez une description plus complète du module',
      autoFixable: false
    });
  }

  const hasReadme = Object.keys(files).some(f => f.includes('README'));
  if (!hasReadme) {
    issues.push({
      severity: 'suggestion',
      category: 'best_practice',
      title: 'Pas de fichier README',
      description: 'Un fichier README facilite la documentation du module',
      suggestion: 'Ajoutez un fichier README.md ou README.rst',
      autoFixable: true,
      fixDescription: 'Générer automatiquement un README'
    });
  }

  if (!spec.license || spec.license === 'proprietary') {
    issues.push({
      severity: 'info',
      category: 'best_practice',
      title: 'Licence propriétaire',
      description: 'Le module utilise une licence propriétaire',
      suggestion: 'Considérez utiliser LGPL-3 ou OEEL-1 pour plus de compatibilité',
      autoFixable: false
    });
  }
}
