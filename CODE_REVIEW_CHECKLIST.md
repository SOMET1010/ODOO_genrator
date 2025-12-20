# CODE REVIEW CHECKLIST

Utilisez cette checklist avant chaque commit pour garantir la qualité du code.

## 1. Architecture et Structure

- [ ] **Un fichier = une responsabilité** - Chaque fichier a un objectif unique et clair
- [ ] **Aucun fichier > 300 lignes** - Les fichiers volumineux sont décomposés
- [ ] **Pas de fichiers doublons** - Aucun fichier *_v2, *_final, *_fix, *_copy, *_old
- [ ] **Structure logique** - Les fichiers sont dans les bons dossiers
- [ ] **Imports organisés** - Les imports sont groupés et triés logiquement

## 2. Code Quality

- [ ] **Pas de console.log** - Tous les console.log sont supprimés
- [ ] **Pas de code mort** - Aucun code commenté ou inutilisé
- [ ] **Pas de duplication** - La logique répétée est mutualisée
- [ ] **Nommage cohérent** - Variables, fonctions et composants bien nommés
- [ ] **Commentaires pertinents** - Commentaires uniquement si nécessaire

## 3. TypeScript

- [ ] **Typage strict** - Pas de `any`, utiliser les types appropriés
- [ ] **Interfaces définies** - Toutes les structures de données sont typées
- [ ] **Erreurs typées** - Les erreurs ont des types personnalisés
- [ ] **Pas d'erreurs TypeScript** - `npm run typecheck` passe sans erreur
- [ ] **Types exportés** - Les types réutilisables sont dans `src/types/`

## 4. React Best Practices

- [ ] **Hooks bien utilisés** - Respect des règles des hooks
- [ ] **Composants purs** - Composants sans effets de bord non gérés
- [ ] **Props typées** - Toutes les props ont des types
- [ ] **State management** - État géré de manière appropriée
- [ ] **Pas de logique métier dans les composants** - Logique extraite dans des hooks/services

## 5. Services et API

- [ ] **Services centralisés** - Toutes les requêtes API sont dans `src/services/`
- [ ] **CRUD mutualisé** - Pas de duplication de logique de base de données
- [ ] **Gestion d'erreurs** - Toutes les erreurs sont gérées correctement
- [ ] **Types de réponse** - Les réponses API sont typées
- [ ] **Supabase bien utilisé** - Utilisation correcte de RLS et des policies

## 6. Performance

- [ ] **Pas de re-renders inutiles** - Utilisation de memo/useMemo si nécessaire
- [ ] **Chargements optimisés** - Images et ressources optimisées
- [ ] **Requêtes efficaces** - Pas de requêtes en boucle ou redondantes
- [ ] **Lazy loading** - Chargement différé des composants lourds

## 7. Sécurité

- [ ] **Pas de secrets exposés** - Aucune clé API ou secret en dur
- [ ] **Validation des entrées** - Toutes les entrées utilisateur sont validées
- [ ] **Sanitization** - Les données utilisateur sont nettoyées
- [ ] **RLS configuré** - Row Level Security activé sur toutes les tables
- [ ] **Authentification** - Routes protégées correctement

## 8. Tests

- [ ] **Build réussi** - `npm run build` passe sans erreur
- [ ] **Linter propre** - `npm run lint` passe sans erreur
- [ ] **Type checking** - `npm run typecheck` passe sans erreur
- [ ] **Tests manuels** - Fonctionnalité testée dans l'interface

## 9. Git et Documentation

- [ ] **Changements ciblés** - Seuls les fichiers nécessaires sont modifiés
- [ ] **Pas de node_modules** - Pas de fichiers de build ou dépendances committés
- [ ] **README à jour** - Documentation mise à jour si nécessaire
- [ ] **Messages de commit clairs** - Messages descriptifs et précis

## 10. Règles Spécifiques au Projet

- [ ] **Odoo v19 compatible** - Code compatible avec Odoo 19 si applicable
- [ ] **Supabase RLS** - Toutes les nouvelles tables ont RLS activé
- [ ] **Mobile responsive** - Interface fonctionne sur mobile
- [ ] **Accessibilité** - Éléments interactifs accessibles au clavier

## Vérifications Automatiques

Exécutez ces commandes avant de committer:

```bash
# Vérification post-modification
./scripts/post-bolt-check.sh

# Linting
npm run lint

# Build
npm run build

# Type checking
npm run typecheck
```

## Actions Correctives

Si une case n'est pas cochée:

1. **Identifier le problème** - Comprendre pourquoi la règle n'est pas respectée
2. **Corriger immédiatement** - Ne pas reporter la correction
3. **Vérifier l'impact** - S'assurer que la correction ne casse rien
4. **Re-tester** - Exécuter les vérifications automatiques

## Exceptions

Les exceptions aux règles doivent être:
- **Documentées** - Expliquer pourquoi l'exception est nécessaire
- **Limitées** - Le moins d'exceptions possible
- **Temporaires** - Plan pour revenir à la règle

## Ressources

- [DEVELOPMENT_RULES.md](./DEVELOPMENT_RULES.md) - Règles détaillées
- [README.md](./README.md) - Documentation du projet
- Scripts dans `./scripts/` - Outils d'automatisation

---

**Note:** Cette checklist est un minimum. Utilisez votre jugement pour garantir la qualité du code.
