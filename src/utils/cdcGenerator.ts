import { CDCData } from '../types/cdc';

export function generateCDCMarkdown(data: CDCData): string {
  const today = new Date().toLocaleDateString('fr-FR');

  const formatList = (text: string): string => {
    if (!text) return '';
    return text
      .split('\n')
      .filter(line => line.trim())
      .map(line => `- ${line.trim()}`)
      .join('\n');
  };

  const formatSubList = (text: string, indent: string = '  '): string => {
    if (!text) return '';
    return text
      .split('\n')
      .filter(line => line.trim())
      .map(line => `${indent}- ${line.trim()}`)
      .join('\n');
  };

  const odooVersionLabel = data.odoo_version || '19.0';

  return `# Cahier des Charges Fonctionnel & Technique
## Projet : ${data.project_name}
### Solution : Odoo Enterprise v${odooVersionLabel}

**Client / Organisation :** ${data.client_name}
**Direction porteuse :** ${data.owner_direction}
**Version du document :** ${data.version || '1.0'}
**Date :** ${today}
**Version Odoo cible :** ${odooVersionLabel}

---

## 1. Contexte et Enjeux

### 1.1 Contexte général

${data.context}

### 1.2 Enjeux métiers

${formatList(data.business_issues)}

### 1.3 Problèmes actuels / limites de l'existant

${data.current_limits}

---

## 2. Objectifs du Projet

### 2.1 Objectif général

${data.main_objective}

### 2.2 Objectifs spécifiques

${formatList(data.specific_objectives)}

### 2.3 Indicateurs de succès (KPIs)

${formatList(data.kpi_list)}

---

## 3. Périmètre Fonctionnel

### 3.1 Modules Odoo concernés

- Version Odoo : **Enterprise v${odooVersionLabel}**
- Modules standards envisagés :
${formatSubList(data.standard_modules)}
- Modules spécifiques à développer :
${formatSubList(data.custom_modules)}

### 3.2 Processus métier couverts

${formatList(data.business_processes)}

### 3.3 Rôles & Profils utilisateurs

${formatList(data.user_roles)}

### 3.4 Exemples de User Stories (format Odoo)

*(À compléter par les ateliers fonctionnels)*

- En tant que **…,** je souhaite **…** afin de **…**
- En tant que **…,** je souhaite **…** afin de **…**

---

## 4. Exigences Techniques (Odoo ${odooVersionLabel} EE)

### 4.1 Architecture & Environnement

- Type d'hébergement : ${data.hosting_type}
- Environnement cible :
  - Production : ${data.env_production}
  - Recette : ${data.env_recette}
  - Développement : ${data.env_dev}

### 4.2 Version & Bonnes pratiques Odoo ${odooVersionLabel} EE

- Respect des conventions Odoo ${odooVersionLabel} EE (API nouvelle, ORM, modèles).${odooVersionLabel === '19.0' || odooVersionLabel === '18.0' ? '\n- Aucun usage des décorateurs obsolètes : `@api.one`, `@api.multi`, anciennes API v7/v8.' : ''}
- Modules encapsulés par domaine fonctionnel (\`nom_module_*\`).
- Pas de surcharge sauvage du core sans justification et validation.
- Utilisation systématique des groupes de sécurité (\`res.groups\`) pour le contrôle d'accès.

### 4.3 Intégrations & Interfaces

${data.integrations}

Format des échanges (à préciser) :

- API REST / Webservices
- Fichiers plats (CSV/Excel)
- Files d'attente / Message broker (optionnel)

---

## 5. Exigences de Sécurité & Conformité

### 5.1 Sécurité applicative

- Authentification basée sur les mécanismes Odoo 19EE.
- Gestion des droits par rôles et groupes (RBAC).
- Journalisation des opérations sensibles (logs, audit trail).
- Gestion stricte des accès administrateur.

### 5.2 Données & conformité réglementaire

${data.compliance}

---

## 6. Performance, Disponibilité & Volumétrie

### 6.1 Volumes attendus

- Nombre d'utilisateurs simultanés : ${data.concurrent_users}
- Volume de documents / enregistrements par an : ${data.data_volume}

### 6.2 Exigences de performance

- Temps de réponse cible des écrans critiques : ${data.response_time}
- Fenêtres de maintenance possibles : ${data.maintenance_windows}

---

## 7. Données, Migration & Reprise

### 7.1 Sources de données existantes

${data.data_sources}

### 7.2 Exigences de migration

- Type de données à reprendre (clients, historiques, factures, contrats…)
- Stratégie de migration (one-shot, progressive, double saisie temporaire)

---

## 8. Reporting & Tableaux de Bord

### 8.1 Besoins de reporting

${formatList(data.reporting_needs)}

### 8.2 Indicateurs pour les directions / métiers

${formatList(data.direction_kpis)}

---

## 9. Organisation du Projet & Gouvernance

### 9.1 Parties prenantes

- Sponsor : ${data.sponsor}
- MOA (métier) : ${data.moa}
- MOE (SI / Odoo) : ${data.moe}
- Intégrateur / Prestataire : ${data.integrator}

### 9.2 Méthode de gestion de projet

${data.methodology}

---

## 10. Planning, Livrables & Critères d'Acceptation

### 10.1 Macro-planning cible

${data.planning}

### 10.2 Livrables attendus

- Cahier des charges validé
- Spécifications fonctionnelles détaillées
- Spécifications techniques (modèles, vues, workflows, sécurité)
- Modules Odoo ${odooVersionLabel} EE développés et testés
- Jeux d'essai et scripts de migration
- Documentation utilisateur et administrateur
- Plan de réversibilité (si applicable)

### 10.3 Critères d'acceptation

${formatList(data.acceptance_criteria)}

---

## 11. Formation, Support & Accompagnement au Changement

### 11.1 Formation

${data.training}

### 11.2 Support

${data.support}

---

## 12. Annexes

- Glossaire des termes fonctionnels et techniques
- Schémas de processus (BPMN, diagrammes)
- Références réglementaires et normatives
`;
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function downloadMarkdown(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function calculateCompletionPercentage(data: Partial<CDCData>): number {
  const requiredFields: (keyof CDCData)[] = [
    'odoo_version',
    'project_name',
    'client_name',
    'owner_direction',
    'context',
    'business_issues',
    'current_limits',
    'main_objective',
    'specific_objectives',
    'kpi_list',
    'standard_modules',
    'custom_modules',
    'business_processes',
    'user_roles',
    'hosting_type',
    'env_production',
    'env_recette',
    'env_dev',
    'integrations',
    'compliance',
    'concurrent_users',
    'data_volume',
    'response_time',
    'maintenance_windows',
    'data_sources',
    'reporting_needs',
    'direction_kpis',
    'sponsor',
    'moa',
    'moe',
    'integrator',
    'methodology',
    'planning',
    'acceptance_criteria',
    'training',
    'support'
  ];

  const filledFields = requiredFields.filter(field => {
    const value = data[field];
    return value && value.toString().trim() !== '';
  });

  return Math.round((filledFields.length / requiredFields.length) * 100);
}
