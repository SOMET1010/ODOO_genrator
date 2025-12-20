#!/bin/bash

echo "🔎 CONTRÔLE POST-BOLT"
echo "===================="

# Fichiers modifiés
echo ""
echo "📝 FICHIERS MODIFIÉS:"
git diff --stat

# Fichiers créés
echo ""
echo "➕ FICHIERS CRÉÉS:"
git status --short | grep "??"

# Fichiers supprimés
echo ""
echo "🗑️ FICHIERS SUPPRIMÉS:"
git status --short | grep " D"

# Compte des changements
echo ""
echo "📊 RÉSUMÉ:"
NEW_FILES=$(git status --short | grep "??" | wc -l)
MODIFIED_FILES=$(git diff --name-only | wc -l)
DELETED_FILES=$(git status --short | grep " D" | wc -l)

echo "  • Nouveaux: $NEW_FILES fichiers"
echo "  • Modifiés: $MODIFIED_FILES fichiers"
echo "  • Supprimés: $DELETED_FILES fichiers"

# Vérifications de qualité
echo ""
echo "🔍 VÉRIFICATIONS AUTOMATIQUES:"

# Recherche de fichiers suspects
SUSPECT_FILES=$(find . -name "*_v2.*" -o -name "*_final.*" -o -name "*_fix.*" -o -name "*_copy.*" -o -name "*_old.*" 2>/dev/null | grep -v node_modules | wc -l)
if [ $SUSPECT_FILES -gt 0 ]; then
  echo "  ⚠️  ATTENTION: $SUSPECT_FILES fichiers suspects trouvés:"
  find . -name "*_v2.*" -o -name "*_final.*" -o -name "*_fix.*" -o -name "*_copy.*" -o -name "*_old.*" 2>/dev/null | grep -v node_modules
else
  echo "  ✅ Aucun fichier suspect"
fi

# Recherche de console.log
CONSOLE_LOGS=$(git diff | grep -c "console.log" || true)
if [ $CONSOLE_LOGS -gt 0 ]; then
  echo "  ⚠️  ATTENTION: $CONSOLE_LOGS console.log ajoutés"
else
  echo "  ✅ Aucun console.log ajouté"
fi

# Taille des fichiers modifiés
echo ""
echo "📏 TAILLE DES FICHIERS MODIFIÉS:"
git diff --name-only | while read file; do
  if [ -f "$file" ]; then
    LINES=$(wc -l < "$file")
    if [ $LINES -gt 300 ]; then
      echo "  ⚠️  $file: $LINES lignes (> 300)"
    fi
  fi
done

echo ""
echo "⚠️  Vérifie CHAQUE nouveau fichier avant commit"
echo "⚠️  Exécute: npm run lint && npm run build avant de committer"
