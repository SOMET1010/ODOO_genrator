export interface CDCData {
  id?: string;
  odoo_version: '17.0' | '18.0' | '19.0';
  project_name: string;
  client_name: string;
  owner_direction: string;
  context: string;
  business_issues: string;
  current_limits: string;
  main_objective: string;
  specific_objectives: string;
  kpi_list: string;
  standard_modules: string;
  custom_modules: string;
  business_processes: string;
  user_roles: string;
  hosting_type: string;
  env_production: string;
  env_recette: string;
  env_dev: string;
  integrations: string;
  compliance: string;
  concurrent_users: string;
  data_volume: string;
  response_time: string;
  maintenance_windows: string;
  data_sources: string;
  reporting_needs: string;
  direction_kpis: string;
  sponsor: string;
  moa: string;
  moe: string;
  integrator: string;
  methodology: string;
  planning: string;
  acceptance_criteria: string;
  training: string;
  support: string;
  version: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
  status?: 'draft' | 'review' | 'validated';
}

export interface CDCFormSection {
  id: number;
  title: string;
  description: string;
  fields: CDCField[];
}

export interface CDCField {
  name: keyof CDCData;
  label: string;
  type: 'text' | 'textarea' | 'multiline' | 'select';
  placeholder?: string;
  defaultValue?: string;
  rows?: number;
  helpText?: string;
  options?: { value: string; label: string }[];
}

export const CDC_SECTIONS: CDCFormSection[] = [
  {
    id: 1,
    title: "Informations Générales",
    description: "Identification du projet et de l'organisation",
    fields: [
      {
        name: "odoo_version",
        label: "Version Odoo cible",
        type: "select",
        defaultValue: "19.0",
        helpText: "Version Odoo à utiliser",
        options: [
          { value: "17.0", label: "17.0" },
          { value: "18.0", label: "18.0" },
          { value: "19.0", label: "19.0" }
        ]
      },
      {
        name: "project_name",
        label: "Nom du projet Odoo",
        type: "text",
        placeholder: "Plateforme Odoo EE",
        defaultValue: "Plateforme Odoo EE"
      },
      {
        name: "client_name",
        label: "Nom du client / organisation",
        type: "text",
        placeholder: "ANSUT",
        defaultValue: "ANSUT"
      },
      {
        name: "owner_direction",
        label: "Direction porteuse",
        type: "text",
        placeholder: "DTDI, DSIS",
        defaultValue: "DTDI",
        helpText: "Ex: DTDI, DSIS"
      }
    ]
  },
  {
    id: 2,
    title: "Contexte et Enjeux",
    description: "Contexte général et enjeux métiers du projet",
    fields: [
      {
        name: "context",
        label: "Contexte du projet",
        type: "textarea",
        placeholder: "Décrivez le contexte général du projet...",
        defaultValue: "Modernisation et unification des processus métier via Odoo 19EE.",
        rows: 4,
        helpText: "Quel problème général le projet résout-il ?"
      },
      {
        name: "business_issues",
        label: "Enjeux métiers (une par ligne)",
        type: "multiline",
        placeholder: "Réduction des tâches manuelles\nTraçabilité des opérations\nAmélioration du pilotage",
        defaultValue: "Réduction des tâches manuelles\nTraçabilité des opérations\nAmélioration du pilotage",
        rows: 6
      },
      {
        name: "current_limits",
        label: "Limites / problèmes de l'existant",
        type: "textarea",
        placeholder: "Décrivez les limites actuelles...",
        defaultValue: "Systèmes hétérogènes, peu intégrés, reporting manuel, manque de traçabilité.",
        rows: 4
      }
    ]
  },
  {
    id: 3,
    title: "Objectifs du Projet",
    description: "Objectifs généraux, spécifiques et indicateurs de succès",
    fields: [
      {
        name: "main_objective",
        label: "Objectif général du projet",
        type: "textarea",
        placeholder: "Quel est l'objectif principal ?",
        defaultValue: "Mettre en place une plateforme intégrée Odoo 19EE pour digitaliser les processus ciblés.",
        rows: 3
      },
      {
        name: "specific_objectives",
        label: "Objectifs spécifiques (une par ligne)",
        type: "multiline",
        placeholder: "Digitaliser les processus clés\nFiabiliser les données\nOffrir des tableaux de bord temps réel",
        defaultValue: "Digitaliser les processus clés\nFiabiliser les données\nOffrir des tableaux de bord temps réel",
        rows: 6
      },
      {
        name: "kpi_list",
        label: "Indicateurs de succès (KPIs)",
        type: "multiline",
        placeholder: "Réduction du temps de traitement\nTaux d'adoption utilisateur\nRéduction des erreurs de saisie",
        defaultValue: "Réduction du temps de traitement\nTaux d'adoption utilisateur\nRéduction des erreurs de saisie",
        rows: 6
      }
    ]
  },
  {
    id: 4,
    title: "Périmètre Fonctionnel",
    description: "Modules, processus métier et rôles utilisateurs",
    fields: [
      {
        name: "standard_modules",
        label: "Modules standards Odoo (une par ligne)",
        type: "multiline",
        placeholder: "base\ncontacts\nmail\nproject\naccount",
        defaultValue: "base\ncontacts\nmail\nproject\naccount",
        rows: 8,
        helpText: "Modules Odoo Enterprise v19 standards à utiliser"
      },
      {
        name: "custom_modules",
        label: "Modules spécifiques à développer (une par ligne)",
        type: "multiline",
        placeholder: "dge_inclusion_core\ndge_marketplace\ndge_api_rest",
        defaultValue: "dge_inclusion_core\ndge_marketplace\ndge_api_rest",
        rows: 6
      },
      {
        name: "business_processes",
        label: "Processus métier principaux (une par ligne)",
        type: "multiline",
        placeholder: "Gestion des demandes\nValidation et workflows\nFacturation\nSuivi des projets",
        defaultValue: "Gestion des demandes\nValidation et workflows\nFacturation\nSuivi des projets",
        rows: 6
      },
      {
        name: "user_roles",
        label: "Rôles utilisateurs (une par ligne)",
        type: "multiline",
        placeholder: "Administrateur système\nUtilisateur métier\nManager\nSuperviseur",
        defaultValue: "Administrateur système\nUtilisateur métier\nManager\nSuperviseur",
        rows: 6
      }
    ]
  },
  {
    id: 5,
    title: "Architecture Technique",
    description: "Environnements et infrastructure",
    fields: [
      {
        name: "hosting_type",
        label: "Type d'hébergement",
        type: "select",
        defaultValue: "Cloud privé souverain",
        helpText: "Type d'infrastructure pour héberger Odoo",
        options: [
          { value: "Cloud privé souverain", label: "Cloud privé souverain" },
          { value: "On-premise", label: "On-premise (sur site)" },
          { value: "Cloud public", label: "Cloud public" },
          { value: "Hybride", label: "Hybride" },
          { value: "SaaS Odoo.com", label: "SaaS Odoo.com" }
        ]
      },
      {
        name: "env_production",
        label: "Description environnement de production",
        type: "textarea",
        placeholder: "Décrivez l'environnement de production...",
        defaultValue: "Cluster Odoo 19EE sécurisé, HA, sauvegardes quotidiennes.",
        rows: 3
      },
      {
        name: "env_recette",
        label: "Description environnement de recette",
        type: "textarea",
        placeholder: "Décrivez l'environnement de recette...",
        defaultValue: "Instance dédiée pour tests fonctionnels et UAT.",
        rows: 3
      },
      {
        name: "env_dev",
        label: "Description environnement de développement",
        type: "textarea",
        placeholder: "Décrivez l'environnement de développement...",
        defaultValue: "Environnement de développement isolé pour les intégrateurs.",
        rows: 3
      }
    ]
  },
  {
    id: 6,
    title: "Intégrations",
    description: "Interfaces et intégrations avec les systèmes existants",
    fields: [
      {
        name: "integrations",
        label: "Intégrations prévues (SI existants, API, etc.)",
        type: "textarea",
        placeholder: "Décrivez les intégrations nécessaires...",
        defaultValue: "Interopérabilité avec ERP Finances\nConnexion aux référentiels d'identité\nIntégration avec système de reporting BI.",
        rows: 6,
        helpText: "API REST, webservices, fichiers plats, etc."
      }
    ]
  },
  {
    id: 7,
    title: "Sécurité et Conformité",
    description: "Exigences de sécurité et conformité réglementaire",
    fields: [
      {
        name: "compliance",
        label: "Contraintes réglementaires / conformité",
        type: "textarea",
        placeholder: "RGPD, lois locales, politiques de sécurité...",
        defaultValue: "Respect des lois ivoiriennes sur la protection des données\nConformité aux politiques de sécurité de l'État.",
        rows: 5,
        helpText: "RGPD, ISO 27001, lois locales, etc."
      }
    ]
  },
  {
    id: 8,
    title: "Performance et Volumétrie",
    description: "Volumes de données et exigences de performance",
    fields: [
      {
        name: "concurrent_users",
        label: "Nombre d'utilisateurs simultanés",
        type: "select",
        defaultValue: "50-100",
        helpText: "Nombre d'utilisateurs connectés en même temps",
        options: [
          { value: "1-10", label: "1-10 utilisateurs" },
          { value: "10-50", label: "10-50 utilisateurs" },
          { value: "50-100", label: "50-100 utilisateurs" },
          { value: "100-200", label: "100-200 utilisateurs" },
          { value: "200-500", label: "200-500 utilisateurs" },
          { value: "500+", label: "Plus de 500 utilisateurs" }
        ]
      },
      {
        name: "data_volume",
        label: "Volume de données annuel estimé",
        type: "text",
        placeholder: "Plusieurs centaines de milliers d'enregistrements",
        defaultValue: "Plusieurs centaines de milliers d'enregistrements"
      },
      {
        name: "response_time",
        label: "Temps de réponse cible",
        type: "text",
        placeholder: "< 3 secondes dans 95% des cas",
        defaultValue: "< 3 secondes dans 95% des cas",
        helpText: "Temps de réponse pour les écrans critiques"
      },
      {
        name: "maintenance_windows",
        label: "Plages de maintenance acceptables",
        type: "text",
        placeholder: "Soirs et week-ends, hors heures de bureau",
        defaultValue: "Soirs et week-ends, hors heures de bureau"
      }
    ]
  },
  {
    id: 9,
    title: "Migration des Données",
    description: "Sources de données et stratégie de migration",
    fields: [
      {
        name: "data_sources",
        label: "Principales sources de données existantes",
        type: "textarea",
        placeholder: "Décrivez les sources de données à migrer...",
        defaultValue: "Fichiers Excel\nAncien ERP\nBases Access ou autres applications métiers",
        rows: 5,
        helpText: "Systèmes existants dont les données doivent être reprises"
      }
    ]
  },
  {
    id: 10,
    title: "Reporting et Tableaux de Bord",
    description: "Besoins en reporting et indicateurs",
    fields: [
      {
        name: "reporting_needs",
        label: "Besoins de reporting (une par ligne)",
        type: "multiline",
        placeholder: "Suivi des demandes\nTableaux de bord par direction\nSynthèse pour la Direction Générale",
        defaultValue: "Suivi des demandes\nTableaux de bord par direction\nSynthèse pour la Direction Générale",
        rows: 6
      },
      {
        name: "direction_kpis",
        label: "Indicateurs pour les directions (une par ligne)",
        type: "multiline",
        placeholder: "Volume de dossiers traités\nDélai moyen de traitement\nTaux de rejet ou de correction",
        defaultValue: "Volume de dossiers traités\nDélai moyen de traitement\nTaux de rejet ou de correction",
        rows: 6
      }
    ]
  },
  {
    id: 11,
    title: "Organisation et Gouvernance",
    description: "Parties prenantes et méthode de gestion de projet",
    fields: [
      {
        name: "sponsor",
        label: "Sponsor du projet",
        type: "text",
        placeholder: "Directeur Général",
        defaultValue: "Directeur Général"
      },
      {
        name: "moa",
        label: "Responsable MOA (métier)",
        type: "text",
        placeholder: "Direction porteuse (ex: DTDI)",
        defaultValue: "Direction porteuse (ex: DTDI)"
      },
      {
        name: "moe",
        label: "Responsable MOE (SI)",
        type: "text",
        placeholder: "Direction des Systèmes d'Information",
        defaultValue: "Direction des Systèmes d'Information"
      },
      {
        name: "integrator",
        label: "Intégrateur / Prestataire",
        type: "text",
        placeholder: "À définir",
        defaultValue: "À définir"
      },
      {
        name: "methodology",
        label: "Méthode de gestion de projet",
        type: "textarea",
        placeholder: "Agile, cycle en V, hybride...",
        defaultValue: "Approche hybride : ateliers agiles + jalons de validation formels",
        rows: 3
      }
    ]
  },
  {
    id: 12,
    title: "Planning et Acceptation",
    description: "Macro-planning, livrables et critères d'acceptation",
    fields: [
      {
        name: "planning",
        label: "Macro-planning cible",
        type: "textarea",
        placeholder: "Phase 1: Cadrage\nPhase 2: Développement\nPhase 3: Tests\nPhase 4: Déploiement",
        defaultValue: "Phase 1 : Cadrage et conception\nPhase 2 : Développement & configuration\nPhase 3 : Tests & recette\nPhase 4 : Mise en production & accompagnement",
        rows: 6
      },
      {
        name: "acceptance_criteria",
        label: "Critères d'acceptation (une par ligne)",
        type: "multiline",
        placeholder: "Fonctionnalités conformes au cahier des charges\nTests de recette validés\nPerformance conforme aux exigences",
        defaultValue: "Fonctionnalités conformes au cahier des charges\nTests de recette validés\nPerformance conforme aux exigences\nDocumentation fournie",
        rows: 6
      },
      {
        name: "training",
        label: "Modalités de formation",
        type: "textarea",
        placeholder: "Décrivez les modalités de formation...",
        defaultValue: "Sessions de formation par profil\nSupports de formation et guides utilisateurs\nSession de transfert de compétences admin/technique",
        rows: 4
      },
      {
        name: "support",
        label: "Modalités de support",
        type: "textarea",
        placeholder: "Décrivez les modalités de support...",
        defaultValue: "Support N1/N2 organisé\nProcédure de gestion des incidents\nEngagements de temps de réponse",
        rows: 4
      }
    ]
  }
];
