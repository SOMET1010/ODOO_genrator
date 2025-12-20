# Générateur de Modules Odoo EE v19

Application web complète pour créer et migrer des modules Odoo avec validation automatique et assurance qualité.

## 🎯 Fonctionnalités Principales

### 1. Création de Nouveaux Modules

- **Import automatique de cahier des charges** (PDF, Word, TXT)
- **Saisie manuelle** avec formulaire intelligent
- **Modèles pré-configurés** (CRM, Projets, Inventaire)
- **Validation en temps réel** des spécifications
- **Aperçu du rendu Odoo** avant génération
- **Export ZIP** prêt à installer

### 2. Migration de Modules Existants

- **Support de toutes les versions** (v8.0 → v19.0)
- **Conversions automatiques** des patterns dépréciés
- **Rapport de qualité détaillé** avec suggestions
- **Validation syntaxique** Python et XML
- **Corrections auto-appliquées** quand possible
- **Export avec rapport** de migration inclus

### 3. Gestion de Projets

- **Authentification utilisateur** (email/mot de passe)
- **Sauvegarde dans le cloud** (Supabase)
- **Historique des versions** des projets
- **Chargement rapide** des projets sauvegardés
- **Partage** entre sessions et appareils

### 4. Assurance Qualité

- **Validation multi-couches**
  - Spécifications avant génération
  - Code Python (syntaxe + bonnes pratiques)
  - Code XML (structure Odoo)
  - Vérification des relations

- **Niveaux de sévérité**
  - 🔴 Critique: Bloque le déploiement
  - 🟠 Élevé: Corrections recommandées
  - 🟡 Moyen: Avertissements
  - 🟢 Faible: Informations

- **Rapport détaillé**
  - Statistiques complètes
  - Liste des changements
  - Suggestions de correction
  - Verdict final

## 🚀 Démarrage Rapide

### Page d'accueil

Au lancement, deux options s'offrent à vous:

1. **Créer un Nouveau Module**
   - Partir de zéro ou d'un cahier des charges
   - Utiliser des modèles pré-configurés
   - Validation en temps réel

2. **Migrer un Module Existant**
   - Convertir vers Odoo v19
   - Corrections automatiques appliquées
   - Rapport de qualité généré

### Création d'un Module

#### Option 1: Import de Cahier des Charges

1. Cliquez sur "Créer un Nouveau Module"
2. Onglet "Importer un Document"
3. Uploadez votre cahier des charges (PDF/Word/TXT)
4. Vérifiez les informations extraites
5. Ajustez si nécessaire
6. Cliquez sur "Générer le Module"

#### Option 2: Utiliser un Modèle

1. Cliquez sur "Modèles" en haut
2. Choisissez un modèle (CRM, Projets, Inventaire)
3. Personnalisez selon vos besoins
4. Générez le module

#### Option 3: Saisie Manuelle

1. Onglet "Saisie Manuelle"
2. Remplissez les informations de base
3. Ajoutez vos modèles et champs
4. Configurez les menus et sécurité
5. Générez le module

### Migration d'un Module

1. Cliquez sur "Migrer un Module Existant"
2. Sélectionnez la version source (ex: v12.0)
3. Sélectionnez la version cible (ex: v19.0)
4. Uploadez le ZIP de votre module
5. Attendez l'analyse et la migration
6. Examinez le rapport de qualité
7. Téléchargez le module migré

## 📋 Structure du Projet

```
src/
├── components/
│   ├── AuthModal.tsx           # Authentification
│   ├── ModuleForm.tsx          # Formulaire de création
│   ├── ModuleMigration.tsx     # Interface de migration
│   ├── PreviewPanel.tsx        # Aperçu et téléchargement
│   ├── OdooPreview.tsx         # Rendu Odoo
│   ├── ProjectsModal.tsx       # Gestion des projets
│   ├── TemplatesModal.tsx      # Sélection de modèles
│   └── ValidationErrors.tsx    # Affichage d'erreurs
├── contexts/
│   └── AuthContext.tsx         # Contexte d'authentification
├── types/
│   ├── odoo.ts                 # Types Odoo
│   └── migration.ts            # Types migration
├── utils/
│   ├── odooGenerators.ts       # Génération de code
│   ├── odooParser.ts           # Parseur de modules
│   ├── migrationEngine.ts      # Moteur de migration
│   ├── codeValidator.ts        # Validation de code
│   ├── validation.ts           # Validation spécifications
│   ├── documentParser.ts       # Parser de documents
│   ├── specificationAnalyzer.ts # Analyse de cahier des charges
│   └── moduleTemplates.ts      # Modèles pré-définis
└── lib/
    └── supabase.ts             # Client Supabase
```

## 🔒 Sécurité et Données

### Base de Données

- **Supabase** pour le stockage
- **Row Level Security** activée
- Les utilisateurs n'accèdent qu'à leurs propres projets
- Chiffrement des communications

### Authentification

- Email/mot de passe via Supabase Auth
- Sessions sécurisées
- Pas de stockage de mots de passe en local

## 🧹 Discipline de Développement

Ce projet suit des règles strictes pour maintenir la qualité du code et éviter le chaos.

### Scripts Disponibles

```bash
# Nettoyage complet de l'environnement
npm run clean

# Vérification avant de commencer un sprint
npm run pre-sprint

# Vérification après modifications
npm run post-check

# Vérification complète de qualité
npm run quality-check

# Rendre les scripts exécutables
npm run prepare-scripts
```

### Règles de Développement

Les 10 règles strictes sont définies dans `DEVELOPMENT_RULES.md`:

1. Un fichier = une responsabilité
2. Interdiction de créer un fichier sans justification
3. Aucune duplication de logique
4. Tous les services CRUD sont mutualisés
5. Aucun composant > 300 lignes
6. Pas de console.log en production
7. Toutes les erreurs doivent être typées
8. Tout nouveau fichier doit être listé avant création
9. Tout refactor doit supprimer l'ancien code
10. Interdiction de créer *_v2, *_final, *_fix sans suppression de l'ancien

### Checklist de Code Review

Avant chaque commit, utilisez `CODE_REVIEW_CHECKLIST.md` pour vérifier:

- Architecture et structure
- Qualité du code
- TypeScript strict
- React best practices
- Services et API
- Performance
- Sécurité
- Tests
- Git et documentation

### Workflow Recommandé

1. **Avant de commencer:**
   ```bash
   npm run pre-sprint
   ```

2. **Pendant le développement:**
   - Respecter les 10 règles
   - Garder les fichiers < 300 lignes
   - Pas de console.log

3. **Après les modifications:**
   ```bash
   npm run post-check
   npm run quality-check
   ```

4. **Avant de committer:**
   - Vérifier la checklist
   - Supprimer le code obsolète
   - S'assurer que tous les tests passent

### Documentation Technique

- `DEVELOPMENT_RULES.md` - Règles détaillées obligatoires
- `CODE_REVIEW_CHECKLIST.md` - Checklist avant commit
- `.editorconfig` - Configuration de formatage
- `scripts/` - Scripts d'automatisation

## 🛠️ Technologies Utilisées

- **React** avec TypeScript
- **Vite** pour le build
- **Tailwind CSS** pour le style
- **Supabase** pour backend
- **JSZip** pour génération ZIP
- **Lucide React** pour les icônes
- **Mammoth** pour parser Word
- **PDF.js** pour parser PDF

## ✅ Garanties de Qualité

### Validation Automatique

- ✅ Syntaxe Python vérifiée
- ✅ Structure XML Odoo validée
- ✅ Relations entre modèles vérifiées
- ✅ Noms de champs valides
- ✅ Pas d'API déprécié
- ✅ Imports corrects

### Corrections Automatiques

Lors de la migration, ces corrections sont appliquées automatiquement:

- `openerp` → `odoo`
- `@api.one` → `@api.model`
- Suppression de `cr, uid`
- `<openerp>` → `<odoo>`
- Mise à jour des dépendances
- Et plus encore...

### Rapport de Qualité

Chaque migration génère un rapport Markdown avec:

- Résumé des problèmes
- Détails par sévérité
- Suggestions de correction
- Verdict final (Prêt/Corrections requises)

## 📊 Exemples de Validations

### Erreur Bloquante

```
❌ ERREUR CRITIQUE
Fichier: models/customer.py
Problème: Parenthèses non appariées (3 ouvertes, 2 fermées)
Action: Le module ne peut pas être généré
```

### Avertissement

```
⚠️ AVERTISSEMENT
Fichier: models/sale.py:45
Problème: Ancien API détecté (cr, uid)
Suggestion: Utiliser le nouveau API Odoo
Auto-corrigible: Non
```

### Correction Automatique

```
✅ CORRIGÉ
Fichier: __manifest__.py
Changement: Dépendance 'web_kanban' supprimée (intégrée dans core)
Action: Automatiquement corrigé
```

## 🎯 Cas d'Usage

### 1. Développeur Odoo

"Je veux créer un module rapidement sans partir de zéro"

→ Utilisez un modèle pré-configuré, personnalisez et générez en quelques minutes

### 2. Consultant Fonctionnel

"J'ai un cahier des charges client, je veux un module"

→ Uploadez le document, laissez l'IA extraire les informations, ajustez et générez

### 3. Équipe de Migration

"Nous devons migrer 50 modules de v12 à v19"

→ Migration automatique avec rapport qualité pour chaque module, corrections guidées

### 4. Chef de Projet

"Je veux sauvegarder et partager mes modules avec l'équipe"

→ Authentification + sauvegarde cloud + chargement sur n'importe quel appareil

## 📝 Bonnes Pratiques

### Création de Modules

1. Commencez avec un modèle si possible
2. Utilisez des noms techniques en snake_case
3. Définissez toutes les relations correctement
4. Ajoutez des descriptions aux modèles
5. Testez l'aperçu avant de télécharger

### Migration de Modules

1. Sauvegardez toujours l'original
2. Lisez le rapport de qualité en entier
3. Corrigez d'abord les problèmes critiques
4. Testez dans un environnement de dev
5. Vérifiez les menus et vues manuellement

### Gestion de Projets

1. Connectez-vous pour sauvegarder automatiquement
2. Utilisez des noms de projets descriptifs
3. Sauvegardez régulièrement pendant l'édition
4. Consultez l'historique pour retrouver des versions

## 🚨 Dépannage

### Le module ne s'installe pas dans Odoo

1. Vérifiez le rapport de qualité
2. Corrigez les erreurs critiques
3. Vérifiez les dépendances dans `__manifest__.py`
4. Consultez les logs Odoo

### Erreurs de migration

1. Lisez les suggestions dans le rapport
2. Les corrections manuelles sont parfois nécessaires
3. Testez progressivement chaque correction

### Problèmes d'authentification

1. Vérifiez votre connexion internet
2. Essayez de vous déconnecter/reconnecter
3. Videz le cache du navigateur

## 📖 Documentation Technique

Consultez `QUALITY_ASSURANCE.md` pour:
- Détails des validations
- Fonctionnement du moteur de migration
- Architecture de la qualité
- Métriques et rapports

## 🔄 Prochaines Fonctionnalités

- [ ] Support des modules communautaires
- [ ] Génération de tests unitaires
- [ ] Intégration Git
- [ ] Collaboration en temps réel
- [ ] Export vers GitHub
- [ ] Templates personnalisés sauvegardables

## 📄 Licence

Ce projet est sous licence LGPL-3.

## 👥 Contribution

Les contributions sont les bienvenues! Assurez-vous de:

1. Tester localement avant de commit
2. Suivre les conventions de code
3. Ajouter des validations pour nouvelles fonctionnalités
4. Documenter les changements

---

**Note**: Cette application génère du code Odoo v19 conforme aux standards. Testez toujours dans un environnement de développement avant déploiement en production!
