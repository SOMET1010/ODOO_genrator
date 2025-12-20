# Guide Rapide - Discipline de Développement

Ce guide vous explique comment utiliser les outils de discipline de développement mis en place.

## Installation et Préparation

### Première utilisation

```bash
# Rendre tous les scripts exécutables
npm run prepare-scripts

# Ou manuellement:
chmod +x ./scripts/*.sh
```

## Workflows Quotidiens

### Scénario 1: Commencer un Nouveau Sprint

**Quand:** Avant de démarrer une nouvelle fonctionnalité

```bash
# 1. Audit pré-sprint
npm run pre-sprint

# Le script va:
# - Exécuter le linter
# - Vérifier le build
# - Type-checker
# - Chercher les fichiers doublons
# - Vérifier la taille des composants
# - Chercher les console.log
```

**Résultat attendu:**
- Tous les checks passent ✅
- Aucun fichier doublon trouvé
- Aucun console.log détecté
- Le build compile sans erreur

### Scénario 2: Après une Session de Développement

**Quand:** Après avoir fait des modifications avec Bolt ou manuellement

```bash
# 1. Vérification post-modification
npm run post-check

# Le script va:
# - Lister les fichiers modifiés
# - Lister les fichiers créés
# - Lister les fichiers supprimés
# - Chercher les fichiers suspects
# - Compter les console.log ajoutés
# - Vérifier la taille des fichiers
```

**Actions recommandées:**
1. Examiner chaque nouveau fichier
2. Vérifier que les fichiers obsolètes sont supprimés
3. Corriger les fichiers suspects (*_v2, *_final, etc.)
4. Supprimer les console.log
5. Découper les fichiers > 300 lignes

### Scénario 3: Avant de Committer

**Quand:** Juste avant de faire un commit Git

```bash
# 1. Vérification complète
npm run quality-check

# Équivalent à:
# npm run lint && npm run typecheck && npm run build
```

**Résultat attendu:**
- ✅ Lint: 0 erreurs
- ✅ TypeCheck: 0 erreurs
- ✅ Build: Succès

**Si des erreurs:**
1. Corriger les erreurs de lint
2. Corriger les erreurs de types
3. Corriger les erreurs de build
4. Re-exécuter `npm run quality-check`

### Scénario 4: Environnement Corrompu

**Quand:**
- Après plusieurs modifications
- node_modules semble incorrect
- Problèmes de cache
- Avant une réinstallation propre

```bash
# ATTENTION: Ce script va:
# - Supprimer node_modules
# - Supprimer dist, build, .cache
# - Supprimer les fichiers temporaires
# - Réinstaller les dépendances

npm run clean

# Temps estimé: 2-5 minutes selon la connexion
```

**Quand NE PAS exécuter:**
- Pendant un build en cours
- Si vous avez des modifications non commitées importantes
- En production

## Checklist Quotidienne

### Matin (Avant de coder)

```bash
☐ git pull
☐ npm run pre-sprint
☐ Lire DEVELOPMENT_RULES.md si besoin
☐ Planifier les fichiers à modifier
```

### Pendant le Développement

```
☐ Respecter les 10 règles
☐ Garder les fichiers < 300 lignes
☐ Mutualiser la logique répétée
☐ Typer strictement
☐ Pas de console.log
```

### Après Modifications

```bash
☐ npm run post-check
☐ Examiner les fichiers créés
☐ Supprimer le code obsolète
☐ Vérifier la checklist (CODE_REVIEW_CHECKLIST.md)
```

### Avant Commit

```bash
☐ npm run quality-check
☐ Corriger toutes les erreurs
☐ Vérifier que pas de fichiers suspects
☐ Message de commit descriptif
```

## Scripts Disponibles

| Script | Commande | Usage |
|--------|----------|-------|
| Nettoyage complet | `npm run clean` | Réinitialiser l'environnement |
| Pré-sprint | `npm run pre-sprint` | Avant nouvelle fonctionnalité |
| Post-check | `npm run post-check` | Après modifications |
| Quality check | `npm run quality-check` | Avant commit |
| Lint seul | `npm run lint` | Vérifier les erreurs ESLint |
| Build seul | `npm run build` | Compiler le projet |
| TypeCheck seul | `npm run typecheck` | Vérifier les types |

## Fichiers de Documentation

| Fichier | Contenu | Quand l'utiliser |
|---------|---------|------------------|
| `DEVELOPMENT_RULES.md` | Règles détaillées | Référence complète |
| `CODE_REVIEW_CHECKLIST.md` | Checklist avant commit | Avant chaque commit |
| `BOLT_PROMPT.md` | Prompt pour Bolt | Au début de chaque session Bolt |
| `QUICK_START_DISCIPLINE.md` | Ce guide | Pour démarrer rapidement |
| `.editorconfig` | Config éditeur | Automatique |

## Intégration avec Bolt

### Avant chaque session Bolt

1. Ouvrir `BOLT_PROMPT.md`
2. Copier le contenu
3. Coller dans Bolt comme instruction système
4. Ou inclure dans votre premier message

### Exemple de prompt pour Bolt

```
[Coller le contenu de BOLT_PROMPT.md]

OBJECTIF DU SPRINT:
- [Décrire la fonctionnalité]

FICHIERS À MODIFIER:
- [Liste des fichiers]

RÈGLES:
- AUCUNE création non demandée
- Refactor autorisé UNIQUEMENT si nécessaire
- Suppression obligatoire de l'ancien code
```

## Résolution de Problèmes

### Le script pre-sprint trouve des erreurs

**Solution:**
1. Corriger les erreurs une par une
2. Commencer par les erreurs critiques (build)
3. Puis les erreurs de types
4. Puis les erreurs de lint
5. Re-exécuter `npm run pre-sprint`

### Le script post-check trouve des fichiers suspects

**Solution:**
1. Identifier chaque fichier suspect
2. Vérifier s'il est nécessaire
3. Si oui: renommer proprement (sans _v2, _final)
4. Si non: supprimer
5. Mettre à jour les imports

### Le build échoue

**Solution:**
1. Lire le message d'erreur complet
2. Identifier le fichier problématique
3. Vérifier les imports
4. Vérifier les types
5. Corriger l'erreur
6. Re-build

### Trop de console.log détectés

**Solution:**
```bash
# Chercher tous les console.log
grep -r "console.log" ./src --include="*.ts" --include="*.tsx"

# Les supprimer manuellement ou utiliser un éditeur
# Puis vérifier:
npm run post-check
```

## Bonnes Pratiques

### ✅ À FAIRE

- Lire le code existant avant de modifier
- Planifier les modifications
- Tester fréquemment
- Committer souvent (petits commits)
- Utiliser les scripts automatiques
- Documenter les décisions importantes
- Mutualiser la logique répétée
- Typer strictement

### ❌ À NE PAS FAIRE

- Créer des fichiers sans justification
- Laisser du code mort
- Ignorer les erreurs de lint
- Committer avec des console.log
- Créer des fichiers *_v2, *_final
- Dupliquer de la logique
- Utiliser `any` en TypeScript
- Créer des composants > 300 lignes

## Support

- Questions sur les règles: Lire `DEVELOPMENT_RULES.md`
- Checklist: Utiliser `CODE_REVIEW_CHECKLIST.md`
- Prompt Bolt: Utiliser `BOLT_PROMPT.md`
- Problèmes techniques: Vérifier les logs dans le terminal

---

**Rappel:** La discipline de développement n'est pas une contrainte, c'est un outil pour maintenir la qualité et la maintenabilité du projet sur le long terme.
