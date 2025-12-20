# RÈGLES DE DÉVELOPPEMENT OBLIGATOIRES

## Règles Strictes Anti-Chaos

### 1. UN FICHIER = UNE RESPONSABILITÉ
- Chaque fichier doit avoir une seule raison de changer
- Pas de mélange de logique métier, UI, et utilitaires dans le même fichier
- Regrouper les fonctionnalités liées qui servent un objectif commun

### 2. INTERDICTION de créer un fichier sans justification
- Chaque nouveau fichier doit avoir une raison claire et documentée
- Vérifier qu'un fichier existant ne peut pas être utilisé
- Documenter le rôle du fichier dans les commentaires d'en-tête

### 3. AUCUNE duplication de logique
- DRY (Don't Repeat Yourself) est obligatoire
- Mutualiser le code répété dans des fonctions utilitaires
- Utiliser des hooks personnalisés pour la logique React réutilisable

### 4. TOUS les services CRUD sont mutualisés
- Créer des services génériques pour les opérations de base de données
- Un seul point d'accès pour chaque entité (users, projects, etc.)
- Centraliser la logique Supabase dans le dossier `src/services/`

### 5. AUCUN composant > 300 lignes
- Décomposer les composants volumineux en sous-composants
- Extraire la logique complexe dans des hooks personnalisés
- Séparer la présentation de la logique métier

### 6. PAS de console.log en production
- Utiliser un système de logging approprié en production
- Supprimer tous les console.log avant le commit
- Utiliser des outils de debugging plutôt que des logs

### 7. TOUTES les erreurs doivent être typées
- Définir des types d'erreur personnalisés
- Gérer les erreurs de manière cohérente dans toute l'application
- Fournir des messages d'erreur clairs et actionnables

### 8. TOUT nouveau fichier doit être listé avant création
- Documenter la structure des fichiers dans le plan
- Justifier chaque création de fichier
- Vérifier l'impact sur l'architecture existante

### 9. TOUT refactor doit supprimer l'ancien code
- Pas de code mort dans le repository
- Supprimer les fichiers obsolètes immédiatement
- Mettre à jour toutes les références

### 10. INTERDICTION de créer *_v2, *_final, *_fix sans suppression de l'ancien
- Remplacer directement l'ancien fichier
- Utiliser Git pour l'historique des versions
- Pas de noms de fichiers temporaires ou de versions

## SI UNE RÈGLE EST VIOLÉE → ARRÊT IMMÉDIAT

Toute violation de ces règles doit entraîner:
1. L'arrêt du développement en cours
2. La correction immédiate du problème
3. La révision de l'approche

## Structure de Projet Recommandée

```
src/
├── components/          # Composants UI uniquement
│   ├── shared/         # Composants réutilisables
│   └── features/       # Composants spécifiques aux fonctionnalités
├── services/           # Services de données (Supabase, API)
├── hooks/              # Hooks personnalisés React
├── utils/              # Fonctions utilitaires pures
├── types/              # Définitions TypeScript
├── contexts/           # Contextes React
└── lib/                # Configuration des bibliothèques
```

## Processus de Développement

### Avant de coder:
1. Lire les règles de développement
2. Exécuter `./scripts/pre-sprint.sh`
3. Planifier les fichiers à modifier/créer

### Pendant le développement:
1. Respecter la limite de 300 lignes par fichier
2. Tester au fur et à mesure
3. Commenter uniquement si nécessaire

### Après le développement:
1. Exécuter `./scripts/post-bolt-check.sh`
2. Vérifier les violations de règles
3. Exécuter `npm run lint && npm run build`
4. Supprimer tout code temporaire ou obsolète

## Conventions de Nommage

### Fichiers:
- Composants: `PascalCase.tsx`
- Utilitaires: `camelCase.ts`
- Types: `camelCase.ts` ou `PascalCase.ts`
- Services: `camelCase.ts`

### Variables et Fonctions:
- Variables: `camelCase`
- Constantes: `UPPER_SNAKE_CASE`
- Fonctions: `camelCase`
- Types/Interfaces: `PascalCase`

## Gestion des Erreurs

```typescript
// ✅ BON
try {
  const result = await someOperation();
  return result;
} catch (error) {
  if (error instanceof CustomError) {
    // Gestion spécifique
  }
  throw error;
}

// ❌ MAUVAIS
try {
  const result = await someOperation();
  return result;
} catch (error) {
  console.log(error); // Pas de console.log!
}
```

## Tests et Qualité

- Exécuter `npm run lint` avant chaque commit
- Exécuter `npm run build` pour vérifier la compilation
- Exécuter `npm run typecheck` pour vérifier les types

## Scripts Disponibles

- `./scripts/clean-dev.sh` - Nettoyage complet de l'environnement
- `./scripts/pre-sprint.sh` - Audit avant développement
- `./scripts/post-bolt-check.sh` - Vérification après modifications

## Ressources

- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [React Best Practices](https://react.dev/learn/thinking-in-react)
- [Clean Code Principles](https://github.com/ryanmcdermott/clean-code-javascript)
