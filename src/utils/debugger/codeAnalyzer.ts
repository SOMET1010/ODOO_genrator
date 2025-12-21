import { DebugIssue } from './types';

export function analyzeGeneratedCode(files: Record<string, string>, issues: DebugIssue[]): void {
  Object.entries(files).forEach(([path, content]) => {
    if (path.endsWith('.py')) {
      if (!content.includes('# -*- coding: utf-8 -*-')) {
        issues.push({
          severity: 'warning',
          category: 'best_practice',
          title: `Encodage UTF-8 manquant: ${path}`,
          description: 'Il est recommandé de déclarer l\'encodage UTF-8 en haut de chaque fichier Python',
          location: path,
          suggestion: 'Ajoutez # -*- coding: utf-8 -*- en première ligne',
          autoFixable: true,
          fixDescription: 'Ajouter automatiquement la déclaration d\'encodage'
        });
      }

      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (line.length > 120) {
          issues.push({
            severity: 'suggestion',
            category: 'best_practice',
            title: `Ligne trop longue: ${path}:${index + 1}`,
            description: `Ligne de ${line.length} caractères (recommandé: max 120)`,
            location: `${path}:${index + 1}`,
            suggestion: 'Divisez la ligne pour améliorer la lisibilité',
            autoFixable: false
          });
        }
      });
    }
  });
}
