#!/bin/bash

echo "🎯 RITUEL PRE-SPRINT"
echo "===================="

# Étape A — Audit rapide
echo ""
echo "📋 ÉTAPE A — AUDIT RAPIDE"
echo ""
echo "  🔍 Exécution du linter..."
npm run lint

echo ""
echo "  🔨 Vérification du build..."
npm run build

echo ""
echo "  ✅ Type checking..."
npm run typecheck

# Étape B — Vérification structure
echo ""
echo "📂 ÉTAPE B — VÉRIFICATION STRUCTURE"
echo ""

# Recherche de fichiers doublons
echo "  🔍 Recherche de doublons..."
DUPLICATES=$(find ./src -name "*_v2.*" -o -name "*_final.*" -o -name "*_fix.*" -o -name "*_copy.*" -o -name "*_old.*" -o -name "*_backup.*" 2>/dev/null | wc -l)
if [ $DUPLICATES -gt 0 ]; then
  echo "  ❌ $DUPLICATES fichiers doublons trouvés:"
  find ./src -name "*_v2.*" -o -name "*_final.*" -o -name "*_fix.*" -o -name "*_copy.*" -o -name "*_old.*" -o -name "*_backup.*" 2>/dev/null
else
  echo "  ✅ Pas de fichiers doublons"
fi

# Vérification des composants trop longs
echo ""
echo "  📏 Vérification taille des composants..."
LARGE_FILES=0
find ./src/components -name "*.tsx" -o -name "*.ts" 2>/dev/null | while read file; do
  LINES=$(wc -l < "$file")
  if [ $LINES -gt 300 ]; then
    echo "  ⚠️  $file: $LINES lignes (limite: 300)"
    LARGE_FILES=$((LARGE_FILES + 1))
  fi
done

# Vérification de la structure des dossiers
echo ""
echo "  🗂️  Structure des dossiers:"
if [ -d "./src/services" ]; then
  echo "  ✅ Services centralisés"
else
  echo "  ⚠️  Dossier services/ manquant"
fi

if [ -d "./src/components" ]; then
  echo "  ✅ Composants organisés"
else
  echo "  ⚠️  Dossier components/ manquant"
fi

if [ -d "./src/utils" ]; then
  echo "  ✅ Utilitaires présents"
else
  echo "  ⚠️  Dossier utils/ manquant"
fi

if [ -d "./src/types" ]; then
  echo "  ✅ Types centralisés"
else
  echo "  ⚠️  Dossier types/ manquant"
fi

# Recherche de console.log en production
echo ""
echo "  🔍 Recherche de console.log..."
CONSOLE_COUNT=$(grep -r "console.log" ./src --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v "node_modules" | wc -l)
if [ $CONSOLE_COUNT -gt 0 ]; then
  echo "  ⚠️  $CONSOLE_COUNT console.log trouvés dans le code"
else
  echo "  ✅ Aucun console.log trouvé"
fi

# Étape C — État Git
echo ""
echo "📊 ÉTAPE C — ÉTAT GIT"
echo ""
git status --short

# Résumé final
echo ""
echo "✅ AUDIT PRE-SPRINT TERMINÉ"
echo ""
echo "📝 PROMPT BOLT RECOMMANDÉ:"
echo "─────────────────────────────────────────────────"
echo "OBJECTIF DU SPRINT:"
echo "- [Décrire la fonctionnalité unique]"
echo ""
echo "FICHIERS À MODIFIER:"
echo "- [Liste précise des fichiers]"
echo ""
echo "RÈGLES:"
echo "- AUCUNE création non demandée"
echo "- Refactor autorisé UNIQUEMENT si nécessaire"
echo "- Suppression obligatoire de l'ancien code en cas de refactor"
echo "- Respect des 10 règles de développement"
echo "─────────────────────────────────────────────────"
