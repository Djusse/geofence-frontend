#!/bin/bash

# Script de diagnostic de performance pour Yowfencer Frontend

echo "🔍 Diagnostic de Performance - Yowfencer Frontend"
echo "================================================"
echo ""

# 1. Vérifier le mode actuel
echo "1️⃣ Mode d'exécution actuel:"
if pgrep -f "next dev" > /dev/null; then
    echo "   ⚠️  Mode DÉVELOPPEMENT détecté (peut causer de la latence)"
    echo "   💡 Recommandation: Tester en mode production"
else
    echo "   ✅ Pas de serveur dev en cours"
fi
echo ""

# 2. Vérifier la taille du node_modules
echo "2️⃣ Taille des dépendances:"
if [ -d "node_modules" ]; then
    SIZE=$(du -sh node_modules 2>/dev/null | cut -f1)
    echo "   📦 node_modules: $SIZE"
else
    echo "   ⚠️  node_modules non trouvé"
fi
echo ""

# 3. Vérifier les fichiers de build
echo "3️⃣ Build production:"
if [ -d ".next" ]; then
    echo "   ✅ Dossier .next existe"
    if [ -f ".next/BUILD_ID" ]; then
        BUILD_ID=$(cat .next/BUILD_ID)
        echo "   📝 Build ID: $BUILD_ID"
    fi
else
    echo "   ⚠️  Aucun build trouvé - Exécuter 'npm run build'"
fi
echo ""

# 4. Analyser les dépendances lourdes
echo "4️⃣ Dépendances potentiellement lourdes:"
if [ -f "package.json" ]; then
    echo "   Recherche des packages volumineux..."
    HEAVY_DEPS=("leaflet" "react-leaflet" "recharts" "@reduxjs/toolkit" "@tanstack/react-query")
    for dep in "${HEAVY_DEPS[@]}"; do
        if grep -q "\"$dep\"" package.json; then
            VERSION=$(grep "\"$dep\"" package.json | sed 's/.*: "\(.*\)".*/\1/')
            echo "   📊 $dep: $VERSION"
        fi
    done
else
    echo "   ⚠️  package.json non trouvé"
fi
echo ""

# 5. Vérifier les fichiers TypeScript
echo "5️⃣ Statistiques du projet:"
TS_COUNT=$(find src -name "*.tsx" -o -name "*.ts" 2>/dev/null | wc -l)
echo "   📄 Fichiers TypeScript: $TS_COUNT"

if [ -d "src/components" ]; then
    COMP_COUNT=$(find src/components -name "*.tsx" 2>/dev/null | wc -l)
    echo "   🧩 Composants: $COMP_COUNT"
fi
echo ""

# 6. Vérifier la configuration Next.js
echo "6️⃣ Configuration Next.js:"
if [ -f "next.config.ts" ]; then
    echo "   ✅ next.config.ts trouvé"
    if grep -q "optimizePackageImports" next.config.ts; then
        echo "   ✅ optimizePackageImports activé"
    fi
    if grep -q "reactStrictMode.*true" next.config.ts; then
        echo "   ✅ React Strict Mode activé"
    fi
else
    echo "   ⚠️  next.config.ts non trouvé"
fi
echo ""

# 7. Recommandations
echo "📋 RECOMMANDATIONS:"
echo "=================="
echo ""
echo "🔴 PRIORITÉ 1 - Test Immédiat:"
echo "   1. Arrêter le serveur dev (Ctrl+C)"
echo "   2. Exécuter: npm run build"
echo "   3. Exécuter: npm start"
echo "   4. Tester les boutons → Noter si la latence persiste"
echo ""
echo "🟡 PRIORITÉ 2 - Si la latence persiste:"
echo "   1. Ouvrir React DevTools Profiler"
echo "   2. Enregistrer une interaction avec un bouton lent"
echo "   3. Identifier les composants qui re-render"
echo "   4. Appliquer React.memo() sur les composants lourds"
echo ""
echo "🟢 PRIORITÉ 3 - Optimisations avancées:"
echo "   1. Mémoiser les callbacks avec useCallback"
echo "   2. Créer des sélecteurs Redux mémorisés"
echo "   3. Implémenter le code splitting"
echo ""
echo "📖 Voir PERFORMANCE_ANALYSIS.md pour plus de détails"
echo ""
