import { OdooModuleSpec, OdooModel, OdooField, GeneratedFile } from '../types/odoo';

export interface DebugIssue {
  severity: 'critical' | 'error' | 'warning' | 'info' | 'suggestion';
  category: 'performance' | 'security' | 'best_practice' | 'compatibility' | 'structure' | 'naming';
  title: string;
  description: string;
  location?: string;
  suggestion?: string;
  autoFixable: boolean;
  fixDescription?: string;
}

export interface DebugReport {
  timestamp: string;
  moduleName: string;
  overallHealth: number; // 0-100
  criticalIssues: DebugIssue[];
  errors: DebugIssue[];
  warnings: DebugIssue[];
  suggestions: DebugIssue[];
  metrics: ModuleMetrics;
  codeQuality: CodeQualityMetrics;
}

export interface ModuleMetrics {
  totalModels: number;
  totalFields: number;
  totalFiles: number;
  linesOfCode: number;
  complexity: number;
  modelComplexity: Record<string, number>;
  dependencies: string[];
  securityRules: number;
  menuItems: number;
  views: {
    form: number;
    list: number;
    kanban: number;
    calendar: number;
    pivot: number;
    graph: number;
  };
}

export interface CodeQualityMetrics {
  score: number; // 0-100
  maintainability: number;
  readability: number;
  documentation: number;
  testability: number;
  security: number;
}

export function debugModule(spec: OdooModuleSpec, files: Record<string, string>): DebugReport {
  const issues: DebugIssue[] = [];

  // Analyse structurelle
  analyzeStructure(spec, issues);

  // Analyse des modèles
  analyzeModels(spec.models, issues);

  // Analyse de sécurité
  analyzeSecurity(spec, issues);

  // Analyse des performances
  analyzePerformance(spec, issues);

  // Analyse des meilleures pratiques
  analyzeBestPractices(spec, files, issues);

  // Analyse de compatibilité
  analyzeCompatibility(spec, issues);

  // Analyse du code généré
  analyzeGeneratedCode(files, issues);

  const metrics = calculateMetrics(spec, files);
  const codeQuality = calculateCodeQuality(spec, files, issues);
  const overallHealth = calculateOverallHealth(issues, codeQuality);

  return {
    timestamp: new Date().toISOString(),
    moduleName: spec.name,
    overallHealth,
    criticalIssues: issues.filter(i => i.severity === 'critical'),
    errors: issues.filter(i => i.severity === 'error'),
    warnings: issues.filter(i => i.severity === 'warning'),
    suggestions: issues.filter(i => i.severity === 'suggestion' || i.severity === 'info'),
    metrics,
    codeQuality
  };
}

function analyzeStructure(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  // Vérifier les dépendances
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

  // Vérifier les modèles
  if (spec.models.length === 0) {
    issues.push({
      severity: 'critical',
      category: 'structure',
      title: 'Aucun modèle défini',
      description: 'Le module doit avoir au moins un modèle',
      autoFixable: false
    });
  }

  // Vérifier les menus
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

  // Vérifier la version Odoo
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

function analyzeModels(models: OdooModel[], issues: DebugIssue[]): void {
  models.forEach(model => {
    // Vérifier le nombre de champs
    if (model.fields.length === 0) {
      issues.push({
        severity: 'error',
        category: 'structure',
        title: `Modèle ${model.name} sans champs`,
        description: 'Un modèle doit avoir au moins un champ',
        location: model.name,
        autoFixable: false
      });
    }

    // Vérifier si le modèle a un champ name
    const hasNameField = model.fields.some(f => f.name === 'name');
    if (!hasNameField && !model.inherits) {
      issues.push({
        severity: 'warning',
        category: 'best_practice',
        title: `Modèle ${model.name} sans champ "name"`,
        description: 'Il est fortement recommandé d\'avoir un champ "name" pour identifier les enregistrements',
        location: model.name,
        suggestion: 'Ajoutez un champ "name" de type Char',
        autoFixable: true,
        fixDescription: 'Ajouter automatiquement un champ "name"'
      });
    }

    // Vérifier la complexité du modèle
    const complexity = model.fields.length;
    if (complexity > 50) {
      issues.push({
        severity: 'warning',
        category: 'performance',
        title: `Modèle ${model.name} très complexe`,
        description: `Le modèle a ${complexity} champs, ce qui peut affecter les performances`,
        location: model.name,
        suggestion: 'Considérez diviser ce modèle en plusieurs modèles plus petits',
        autoFixable: false
      });
    }

    // Analyser les champs
    analyzeFields(model, issues);

    // Vérifier les relations circulaires
    checkCircularRelations(model, models, issues);
  });
}

function analyzeFields(model: OdooModel, issues: DebugIssue[]): void {
  model.fields.forEach(field => {
    // Vérifier les champs de sélection sans options
    if (field.type === 'selection' && (!field.selectionOptions || field.selectionOptions.length === 0)) {
      issues.push({
        severity: 'suggestion',
        category: 'best_practice',
        title: `Champ "${field.name}" sans options`,
        description: 'Le champ de sélection n\'a pas d\'options définies. Les options peuvent être définies dynamiquement via une méthode Python.',
        location: `${model.name}.${field.name}`,
        autoFixable: false
      });
    }

    // Vérifier les relations
    if (['many2one', 'one2many', 'many2many'].includes(field.type)) {
      if (!field.relation) {
        issues.push({
          severity: 'error',
          category: 'structure',
          title: `Champ relationnel "${field.name}" sans relation`,
          description: 'Un champ relationnel doit spécifier le modèle cible',
          location: `${model.name}.${field.name}`,
          autoFixable: false
        });
      }
    }

    // Vérifier les champs computed sans store
    if (field.compute && !field.store) {
      issues.push({
        severity: 'info',
        category: 'performance',
        title: `Champ calculé "${field.name}" non stocké`,
        description: 'Les champs calculés non stockés sont recalculés à chaque lecture, ce qui peut affecter les performances',
        location: `${model.name}.${field.name}`,
        suggestion: 'Ajoutez store=True si les valeurs ne changent pas fréquemment',
        autoFixable: false
      });
    }

    // Vérifier les noms de champs trop longs
    if (field.name.length > 30) {
      issues.push({
        severity: 'suggestion',
        category: 'naming',
        title: `Nom de champ "${field.name}" trop long`,
        description: 'Les noms de champs courts sont plus faciles à maintenir',
        location: `${model.name}.${field.name}`,
        suggestion: 'Utilisez des noms plus concis',
        autoFixable: false
      });
    }
  });
}

function checkCircularRelations(model: OdooModel, allModels: OdooModel[], issues: DebugIssue[]): void {
  model.fields.forEach(field => {
    if (field.relation && field.relation === model.tableName) {
      issues.push({
        severity: 'info',
        category: 'structure',
        title: `Relation auto-référentielle sur "${field.name}"`,
        description: 'Le champ fait référence au même modèle (relation parent-enfant)',
        location: `${model.name}.${field.name}`,
        autoFixable: false
      });
    }
  });
}

function analyzeSecurity(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  // Vérifier les groupes de sécurité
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

  // Vérifier les règles d'accès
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
    // Vérifier que tous les modèles ont des règles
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

  // Vérifier les règles record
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

function analyzePerformance(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  spec.models.forEach(model => {
    // Vérifier les index
    const hasIndexedFields = model.fields.some(f => f.index);
    if (!hasIndexedFields && model.fields.length > 10) {
      issues.push({
        severity: 'suggestion',
        category: 'performance',
        title: `Modèle ${model.name} sans index`,
        description: 'L\'ajout d\'index sur les champs fréquemment recherchés améliore les performances',
        location: model.name,
        suggestion: 'Ajoutez index=True sur les champs utilisés dans les recherches',
        autoFixable: false
      });
    }

    // Vérifier les champs Text sans limite
    const textFields = model.fields.filter(f => f.type === 'text');
    if (textFields.length > 5) {
      issues.push({
        severity: 'warning',
        category: 'performance',
        title: `Modèle ${model.name} avec beaucoup de champs Text`,
        description: `${textFields.length} champs Text peuvent ralentir les requêtes`,
        location: model.name,
        suggestion: 'Considérez utiliser HTML pour les champs qui nécessitent du formatage',
        autoFixable: false
      });
    }
  });
}

function analyzeBestPractices(spec: OdooModuleSpec, files: Record<string, string>, issues: DebugIssue[]): void {
  // Vérifier la documentation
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

  // Vérifier le README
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

  // Vérifier la licence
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

function analyzeCompatibility(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  // Vérifier les dépendances obsolètes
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

  // Vérifier les noms de modèles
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

function analyzeGeneratedCode(files: Record<string, string>, issues: DebugIssue[]): void {
  Object.entries(files).forEach(([path, content]) => {
    if (path.endsWith('.py')) {
      // Vérifier l'encodage UTF-8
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

      // Vérifier les lignes trop longues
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

function calculateMetrics(spec: OdooModuleSpec, files: Record<string, string>): ModuleMetrics {
  const totalFields = spec.models.reduce((sum, model) => sum + model.fields.length, 0);
  const linesOfCode = Object.values(files).reduce((sum, content) => sum + content.split('\n').length, 0);

  const modelComplexity: Record<string, number> = {};
  spec.models.forEach(model => {
    modelComplexity[model.name] = model.fields.length;
  });

  return {
    totalModels: spec.models.length,
    totalFields,
    totalFiles: Object.keys(files).length,
    linesOfCode,
    complexity: Math.round(totalFields / Math.max(spec.models.length, 1)),
    modelComplexity,
    dependencies: spec.depends,
    securityRules: spec.security.rules.length,
    menuItems: spec.menus.length,
    views: {
      form: spec.views.filter(v => v.type === 'form').length,
      list: spec.views.filter(v => v.type === 'tree').length,
      kanban: spec.views.filter(v => v.type === 'kanban').length,
      calendar: spec.views.filter(v => v.type === 'calendar').length,
      pivot: spec.views.filter(v => v.type === 'pivot').length,
      graph: spec.views.filter(v => v.type === 'graph').length
    }
  };
}

function calculateCodeQuality(spec: OdooModuleSpec, files: Record<string, string>, issues: DebugIssue[]): CodeQualityMetrics {
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;

  // Score global (0-100)
  const score = Math.max(0, 100 - (criticalCount * 20) - (errorCount * 10) - (warningCount * 5));

  // Maintenabilité
  const maintainability = Math.max(0, 100 - (spec.models.length > 10 ? 20 : 0) - (errorCount * 5));

  // Lisibilité
  const readability = Math.max(0, 100 - (warningCount * 3));

  // Documentation
  const hasDescription = spec.description && spec.description.length > 50;
  const hasReadme = Object.keys(files).some(f => f.includes('README'));
  const documentation = (hasDescription ? 50 : 0) + (hasReadme ? 50 : 0);

  // Testabilité
  const testability = Math.max(0, 100 - (spec.models.length > 20 ? 30 : 0));

  // Sécurité
  const securityIssues = issues.filter(i => i.category === 'security').length;
  const security = Math.max(0, 100 - (securityIssues * 15));

  return {
    score,
    maintainability,
    readability,
    documentation,
    testability,
    security
  };
}

function calculateOverallHealth(issues: DebugIssue[], codeQuality: CodeQualityMetrics): number {
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const errorCount = issues.filter(i => i.severity === 'error').length;

  // Si problèmes critiques, santé max 30%
  if (criticalCount > 0) {
    return Math.min(30, codeQuality.score / 3);
  }

  // Si erreurs, santé max 60%
  if (errorCount > 0) {
    return Math.min(60, codeQuality.score * 0.6);
  }

  // Sinon, utiliser le score de qualité
  return codeQuality.score;
}
