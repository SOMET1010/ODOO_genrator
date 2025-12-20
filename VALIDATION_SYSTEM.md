# Système de Validation de Modules Odoo 19

## Vue d'ensemble

Le générateur de modules Odoo intègre désormais un système de validation complet qui vérifie automatiquement la conformité des modules générés avec les standards Odoo 19 EE.

## Fonctionnalités

### 1. Validation Automatique

Le système vérifie:

#### Sécurité
- Présence du fichier `ir.model.access.csv`
- Validité des règles d'accès (8 colonnes requises)
- Permissions configurées correctement

#### Python
- Absence de décorateurs obsolètes (`@api.one`, `@api.multi`)
- Absence d'anciennes API (`osv.osv`, `osv.Model`)
- Labels `string=` sur tous les champs
- Utilisation de `UserError` au lieu de `osv.except_osv`
- Détection d'usages de `sudo()` (avertissement sécurité)

#### XML
- Structure XML valide
- Tag racine `<odoo>` présent
- Attributs `id` et `model` sur les tags `<record>`
- Remplacement de `states=` par `invisible=`
- Pas de chaînes vides (`string=""`)

#### Manifest
- Présence de toutes les clés requises (`name`, `version`, `author`, `license`)
- Version conforme Odoo 19 (19.0.x.x.x)
- Fichiers listés dans `data` existent physiquement
- Licence appropriée (LGPL-3 ou OEEL-1)

#### Structure
- Fichiers `__init__.py` présents dans tous les dossiers Python
- Imports corrects dans `__init__.py`
- Organisation des fichiers cohérente

### 2. Système de Score

Chaque module reçoit un score de qualité de 0 à 100:

- **90-100**: Excellent - Module production-ready
- **70-89**: Bon - Quelques ajustements mineurs
- **50-69**: Moyen - Nécessite des corrections
- **0-49**: Faible - Corrections majeures requises

Le score est calculé ainsi:
- -10 points par erreur
- -2 points par avertissement

### 3. Auto-Fix Intelligent

Le système peut corriger automatiquement:

#### Manifest
- Ajouter les clés manquantes (`license`, `author`, `category`)
- Corriger le format de version

#### Python
- Supprimer les décorateurs obsolètes
- Remplacer l'ancienne API osv
- Ajouter les labels `string=` manquants
- Convertir `osv.except_osv` en `UserError`

#### XML
- Ajouter le tag racine `<odoo>` si manquant
- Convertir `states=` en `invisible=`

#### Sécurité
- Générer automatiquement `ir.model.access.csv`
- Créer des règles d'accès par défaut pour tous les modèles

#### Structure
- Créer les fichiers `__init__.py` manquants
- Générer les imports automatiquement

### 4. Interface Utilisateur

#### Bouton de Validation
Cliquez sur **"Valider"** dans le panneau de prévisualisation pour lancer l'analyse.

#### Panneau de Résultats
Le panneau affiche:
- Score de qualité global
- Nombre d'erreurs, avertissements et informations
- Liste détaillée des problèmes par catégorie
- Suggestions de corrections

#### Auto-Fix
Cliquez sur **"Auto-Fix"** pour appliquer automatiquement les corrections disponibles.

## Utilisation

### Dans l'Interface Web

1. Générez votre module normalement
2. Dans le panneau de prévisualisation, cliquez sur **"Valider"**
3. Consultez les résultats de validation
4. Si des erreurs sont auto-fixables, cliquez sur **"Auto-Fix"**
5. Téléchargez le module corrigé

### Script Python Standalone

Un script Python autonome est également disponible:

```bash
python public/odoo19_guardrail.py /path/to/module
```

Le script génère un rapport JSON complet avec toutes les erreurs détectées.

## Catégories d'Issues

### Erreurs (Bloquantes)
- Empêchent l'installation ou le fonctionnement du module
- Doivent être corrigées avant mise en production
- Exemples: syntax Python, XML invalide, sécurité manquante

### Avertissements (Importantes)
- Ne bloquent pas le module mais indiquent des problèmes
- Devraient être corrigées pour respecter les bonnes pratiques
- Exemples: champs sans label, usage de sudo(), attributs dépréciés

### Informations (Optionnelles)
- Notes informatives sur la structure du module
- Bonnes à connaître mais pas bloquantes
- Exemples: nouveau modèle créé, nombre de règles de sécurité

## Bonnes Pratiques

### Avant Export
1. Toujours valider votre module avant export
2. Corriger toutes les erreurs
3. Traiter les avertissements de sécurité
4. Vérifier le score (minimum 70/100 recommandé)

### Développement
1. Utiliser l'auto-fix pour gagner du temps
2. Comprendre chaque erreur avant de corriger
3. Tester le module après corrections
4. Consulter la documentation Odoo pour les cas complexes

### Sécurité
1. Ne jamais ignorer les erreurs de sécurité
2. Vérifier les permissions des modèles
3. Auditer les usages de `sudo()`
4. Configurer les groupes utilisateurs appropriés

## Erreurs Courantes Évitées

### 1. Manifest Incomplet
❌ **Avant:** Manifest sans license
✅ **Après:** License LGPL-3 ajoutée automatiquement

### 2. Décorateurs Obsolètes
❌ **Avant:** `@api.one` et `@api.multi`
✅ **Après:** Décorateurs supprimés (pas nécessaires en v19)

### 3. Ancienne API
❌ **Avant:** `from osv import osv` et `osv.osv`
✅ **Après:** `from odoo import models` et `models.Model`

### 4. Champs Sans Label
❌ **Avant:** `name = fields.Char()`
✅ **Après:** `name = fields.Char(string='Name')`

### 5. Sécurité Manquante
❌ **Avant:** Pas de `ir.model.access.csv`
✅ **Après:** Fichier généré avec permissions par défaut

### 6. XML Déprécié
❌ **Avant:** `<field name="state" states="draft,confirm"/>`
✅ **Après:** `<field name="state" invisible="state not in ['draft', 'confirm']"/>`

## Architecture

```
src/utils/
├── moduleValidator.ts       # Moteur de validation principal
├── moduleAutoFix.ts         # Système d'auto-correction
└── odooGenerators.ts        # Générateurs mis à jour

src/components/
└── ValidationPanel.tsx      # Interface de validation

public/
└── odoo19_guardrail.py     # Script Python standalone
```

## Évolutions Futures

- [ ] Support des modules multi-société
- [ ] Validation de la sécurité RLS avancée
- [ ] Tests unitaires automatiques
- [ ] Intégration CI/CD
- [ ] Validation des traductions (i18n)
- [ ] Analyse de performance du code
- [ ] Détection de code dupliqué

## Support

Pour toute question ou problème:
1. Consultez cette documentation
2. Vérifiez les logs de validation
3. Testez avec l'auto-fix
4. Référez-vous à la documentation Odoo 19

---

*Ce système garantit que chaque module généré respecte les standards de qualité Odoo 19 EE.*
