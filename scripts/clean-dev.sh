#!/bin/bash

echo "🧹 DÉMARRAGE DU NETTOYAGE DEV..."

# 1. Suppression des dépendances locales
echo "🗑️ Suppression node_modules / caches..."
rm -rf node_modules
rm -rf .next
rm -rf dist
rm -rf build
rm -rf .turbo
rm -rf .vite
rm -rf .cache

# 2. Nettoyage des fichiers temporaires IA
echo "🧠 Suppression fichiers IA temporaires..."
find . -name "*.bak" -delete
find . -name "*.tmp" -delete
find . -name "*_old.*" -delete
find . -name "*_copy.*" -delete
find . -name "*_ai.*" -delete

# 3. Nettoyage logs
echo "📜 Suppression des logs..."
find . -name "*.log" -delete

# 4. Vérification Git
echo "🔍 Vérification Git..."
git status

# 5. Réinstallation propre
echo "📦 Réinstallation dépendances..."
npm install

echo "✅ NETTOYAGE TERMINÉ – ENV DEV PROPRE"
