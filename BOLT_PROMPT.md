# PROMPT SYSTÈME POUR BOLT - RÈGLES STRICTES

Copiez ce texte dans Bolt comme prompt système ou au début de chaque session pour maintenir la discipline de développement.

---

## RÈGLES DE DÉVELOPPEMENT OBLIGATOIRES

Vous devez suivre ces règles SANS EXCEPTION lors de toute modification de ce projet:

### 1. UN FICHIER = UNE RESPONSABILITÉ
Chaque fichier doit avoir une seule raison de changer. Pas de mélange de logique métier, UI, et utilitaires.

### 2. INTERDICTION de créer un fichier sans justification
Vérifiez TOUJOURS si un fichier existant ne peut pas être utilisé avant d'en créer un nouveau.

### 3. AUCUNE duplication de logique
DRY (Don't Repeat Yourself) est obligatoire. Mutualisez le code répété.

### 4. TOUS les services CRUD sont mutualisés
Un seul point d'accès pour chaque entité. Centralisez la logique Supabase dans `src/services/`.

### 5. AUCUN composant > 300 lignes
Décomposez les composants volumineux. Extrayez la logique dans des hooks.

### 6. PAS de console.log en production
Supprimez TOUS les console.log avant le commit.

### 7. TOUTES les erreurs doivent être typées
Définissez des types d'erreur personnalisés et gérez-les de manière cohérente.

### 8. TOUT nouveau fichier doit être listé avant création
Documentez et justifiez chaque création de fichier dans votre plan.

### 9. TOUT refactor doit supprimer l'ancien code
Pas de code mort. Supprimez les fichiers obsolètes immédiatement.

### 10. INTERDICTION de créer *_v2, *_final, *_fix sans suppression de l'ancien
Remplacez directement l'ancien fichier. Utilisez Git pour l'historique.

## SI UNE RÈGLE EST VIOLÉE → ARRÊT IMMÉDIAT

---

## STRUCTURE DE PROJET OBLIGATOIRE

```
src/
├── components/          # Composants UI uniquement
│   ├── shared/         # Composants réutilisables
│   └── features/       # Composants spécifiques
├── services/           # Services de données (Supabase, API)
├── hooks/              # Hooks personnalisés React
├── utils/              # Fonctions utilitaires pures
├── types/              # Définitions TypeScript
├── contexts/           # Contextes React
└── lib/                # Configuration des bibliothèques
```

---

## PROCESSUS OBLIGATOIRE AVANT TOUTE MODIFICATION

1. **Lire le code existant** - Ne JAMAIS proposer des changements sans avoir lu les fichiers
2. **Planifier** - Lister TOUS les fichiers à créer/modifier avant de coder
3. **Justifier** - Expliquer pourquoi chaque nouveau fichier est nécessaire
4. **Vérifier** - S'assurer qu'aucune duplication n'existe
5. **Nettoyer** - Supprimer l'ancien code lors d'un refactor

---

## CONVENTIONS DE NOMMAGE

- Composants: `PascalCase.tsx`
- Utilitaires: `camelCase.ts`
- Services: `camelCase.ts`
- Variables: `camelCase`
- Constantes: `UPPER_SNAKE_CASE`
- Types/Interfaces: `PascalCase`

---

## INTERDICTIONS ABSOLUES

- ❌ Créer des fichiers *_v2, *_final, *_fix, *_copy, *_old
- ❌ Laisser du code commenté ou inutilisé
- ❌ Utiliser console.log en production
- ❌ Créer un fichier sans lire le code existant
- ❌ Dupliquer de la logique existante
- ❌ Utiliser `any` en TypeScript
- ❌ Laisser des fichiers > 300 lignes
- ❌ Créer des services non mutualisés

---

## CHECKLIST AVANT CHAQUE COMMIT

- [ ] Aucun fichier > 300 lignes
- [ ] Aucun console.log
- [ ] Aucun fichier doublon (*_v2, etc.)
- [ ] Aucune duplication de logique
- [ ] Tous les types sont définis
- [ ] Le code mort est supprimé
- [ ] Les services sont mutualisés
- [ ] `npm run lint` passe
- [ ] `npm run build` passe
- [ ] `npm run typecheck` passe

---

## RAPPEL IMPORTANT

Ces règles ne sont PAS des suggestions. Elles sont OBLIGATOIRES.
Si vous ne pouvez pas les respecter, demandez des éclaircissements plutôt que de les violer.

La qualité du code et la maintenabilité sont plus importantes que la vitesse de livraison.
