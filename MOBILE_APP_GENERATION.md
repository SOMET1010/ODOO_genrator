# Génération d'Applications Mobiles Odoo

## Vue d'ensemble

Le générateur de modules Odoo intègre désormais un système de génération d'applications mobiles natives (React Native et Flutter) qui se connectent directement à votre backend Odoo via API REST.

## Fonctionnalités

### Frameworks Supportés

#### 1. React Native (avec Expo)
- **Langage**: TypeScript
- **UI Framework**: React Native
- **Navigation**: React Navigation
- **État**: React Hooks + Context API
- **HTTP**: Axios
- **Stockage**: AsyncStorage
- **Plateformes**: iOS, Android, Web

#### 2. Flutter
- **Langage**: Dart
- **UI Framework**: Material Design
- **État**: Provider Pattern
- **HTTP**: http package
- **Stockage**: SharedPreferences
- **Plateformes**: iOS, Android, Web, Desktop

### Fonctionnalités Générées

#### Authentification
- Écran de connexion avec validation
- Gestion de session automatique
- Stockage sécurisé des credentials
- Déconnexion

#### Client API Odoo
- Authentification Odoo
- CRUD complet (Create, Read, Update, Delete)
- Recherche avec domaines
- Gestion des erreurs
- Timeout et retry

#### Écrans par Modèle
Pour chaque modèle Odoo, l'application génère:

1. **Liste (List View)**
   - Affichage de tous les enregistrements
   - Pull-to-refresh
   - Navigation vers les détails
   - Bouton de création

2. **Détails (Detail View)**
   - Affichage complet d'un enregistrement
   - Tous les champs du modèle
   - Boutons Éditer et Supprimer
   - Navigation vers le formulaire

3. **Formulaire (Form View)**
   - Création de nouveaux enregistrements
   - Édition d'enregistrements existants
   - Validation des champs
   - Sauvegarde et annulation

#### Fonctionnalités Optionnelles

- **✅ Authentication**: Connexion sécurisée (activé par défaut)
- **✅ Offline Mode**: Cache local des données (activé par défaut)
- **✅ Data Synchronization**: Sync auto avec Odoo (activé par défaut)
- **⚡ Push Notifications**: Notifications push (optionnel)
- **📷 Camera Integration**: Capture de photos (optionnel)
- **📍 GPS Location**: Géolocalisation (optionnel)
- **🔐 Biometric Auth**: Touch ID / Face ID (optionnel)
- **📱 QR Code Scanner**: Scanner de codes-barres (optionnel)

## Utilisation

### 1. Générer l'Application Mobile

1. **Créez votre module Odoo** normalement
2. **Cliquez sur "App Mobile"** dans le panneau de prévisualisation
3. **Configurez votre application:**

#### Étape 1: Configuration
- Choisissez votre framework (React Native ou Flutter)
- Nom de l'application
- Package name (ex: com.mycompany.myapp)
- URL de votre instance Odoo
- Nom de la base de données Odoo

#### Étape 2: Fonctionnalités
- Activez/désactivez les fonctionnalités selon vos besoins
- Les modèles du module sont automatiquement inclus

#### Étape 3: Thème
- Personnalisez les couleurs de votre application:
  - Couleur principale
  - Couleur secondaire
  - Couleur d'accent
  - Couleur de fond
  - Couleur du texte
  - Couleur des cartes

#### Étape 4: Génération & Téléchargement
- Cliquez sur "Générer l'App"
- Consultez les fichiers générés
- Téléchargez le projet complet

### 2. Installation et Lancement

#### React Native (Expo)

```bash
# Extraire le ZIP
unzip com.myapp.zip
cd com.myapp

# Installer les dépendances
npm install

# Lancer l'application
npm start

# Options de lancement
npm run android  # Android
npm run ios      # iOS (Mac uniquement)
npm run web      # Web
```

**Prérequis:**
- Node.js 18+
- npm ou yarn
- Expo CLI
- Android Studio (pour Android)
- Xcode (pour iOS, Mac uniquement)

#### Flutter

```bash
# Extraire le ZIP
unzip com.myapp.zip
cd com.myapp

# Récupérer les dépendances
flutter pub get

# Lancer l'application
flutter run

# Options de lancement
flutter run -d android     # Android
flutter run -d ios         # iOS (Mac uniquement)
flutter run -d chrome      # Web
```

**Prérequis:**
- Flutter SDK 3.0+
- Dart SDK
- Android Studio (pour Android)
- Xcode (pour iOS, Mac uniquement)

### 3. Configuration Odoo

#### Backend Odoo

Assurez-vous que votre instance Odoo:

1. **Active CORS** (Cross-Origin Resource Sharing):
   ```python
   # Dans votre fichier de configuration Odoo
   # ou via nginx/apache
   Access-Control-Allow-Origin: *
   Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
   Access-Control-Allow-Headers: Content-Type, Authorization
   ```

2. **Expose l'API JSON-RPC**:
   - `/web/session/authenticate`
   - `/web/dataset/search_read`
   - `/web/dataset/call_kw`

3. **Configure les permissions**:
   - Les utilisateurs doivent avoir les droits d'accès aux modèles
   - Vérifiez `ir.model.access.csv` du module

#### Application Mobile

Modifiez la configuration dans le code généré:

**React Native:**
```typescript
// src/services/OdooClient.ts
const ODOO_URL = 'https://your-odoo-instance.com';
const ODOO_DB = 'your_database';
```

**Flutter:**
```dart
// lib/services/odoo_client.dart
const String odooUrl = 'https://your-odoo-instance.com';
const String odooDb = 'your_database';
```

## Architecture de l'Application

### React Native

```
my-app/
├── App.tsx                    # Point d'entrée
├── package.json               # Dépendances
├── src/
│   ├── contexts/
│   │   └── AuthContext.tsx    # Contexte d'authentification
│   ├── services/
│   │   ├── OdooClient.ts      # Client API Odoo
│   │   └── AuthService.ts     # Service d'authentification
│   ├── navigation/
│   │   └── AppNavigator.tsx   # Navigation de l'app
│   ├── screens/
│   │   ├── ModelListScreen.tsx    # Liste
│   │   ├── ModelDetailScreen.tsx  # Détails
│   │   └── ModelFormScreen.tsx    # Formulaire
│   └── theme/
│       └── colors.ts          # Thème de l'app
└── README.md
```

### Flutter

```
my-app/
├── lib/
│   ├── main.dart              # Point d'entrée
│   ├── models/
│   │   └── model.dart         # Modèles de données
│   ├── services/
│   │   ├── odoo_client.dart   # Client API Odoo
│   │   └── auth_service.dart  # Service d'authentification
│   ├── screens/
│   │   ├── model_list_screen.dart    # Liste
│   │   ├── model_detail_screen.dart  # Détails
│   │   └── model_form_screen.dart    # Formulaire
│   ├── widgets/
│   │   └── app_drawer.dart    # Menu latéral
│   └── theme/
│       └── app_theme.dart     # Thème de l'app
├── pubspec.yaml               # Dépendances
└── README.md
```

## API Odoo

### Authentification

```typescript
POST /web/session/authenticate
{
  "jsonrpc": "2.0",
  "params": {
    "db": "database_name",
    "login": "user@example.com",
    "password": "password"
  }
}
```

### Recherche

```typescript
POST /web/dataset/search_read
{
  "jsonrpc": "2.0",
  "params": {
    "model": "model.name",
    "domain": [],
    "fields": [],
    "limit": 80
  }
}
```

### Lecture

```typescript
POST /web/dataset/call_kw
{
  "jsonrpc": "2.0",
  "params": {
    "model": "model.name",
    "method": "read",
    "args": [[id]],
    "kwargs": {}
  }
}
```

### Création

```typescript
POST /web/dataset/call_kw
{
  "jsonrpc": "2.0",
  "params": {
    "model": "model.name",
    "method": "create",
    "args": [{ "field": "value" }],
    "kwargs": {}
  }
}
```

### Mise à jour

```typescript
POST /web/dataset/call_kw
{
  "jsonrpc": "2.0",
  "params": {
    "model": "model.name",
    "method": "write",
    "args": [[id], { "field": "new_value" }],
    "kwargs": {}
  }
}
```

### Suppression

```typescript
POST /web/dataset/call_kw
{
  "jsonrpc": "2.0",
  "params": {
    "model": "model.name",
    "method": "unlink",
    "args": [[id]],
    "kwargs": {}
  }
}
```

## Personnalisation

### Ajouter un Écran Personnalisé

**React Native:**
```typescript
// src/screens/CustomScreen.tsx
import React from 'react';
import { View, Text } from 'react-native';

export default function CustomScreen() {
  return (
    <View>
      <Text>Mon Écran Personnalisé</Text>
    </View>
  );
}

// Ajouter dans src/navigation/AppNavigator.tsx
<Stack.Screen name="Custom" component={CustomScreen} />
```

**Flutter:**
```dart
// lib/screens/custom_screen.dart
import 'package:flutter/material.dart';

class CustomScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Mon Écran Personnalisé')),
      body: Center(child: Text('Contenu personnalisé')),
    );
  }
}
```

### Modifier le Thème

**React Native:**
```typescript
// src/theme/colors.ts
export const colors = {
  primary: '#2563eb',
  secondary: '#1e40af',
  accent: '#f59e0b',
  background: '#f3f4f6',
  text: '#1f2937',
  card: '#ffffff',
};
```

**Flutter:**
```dart
// lib/theme/app_theme.dart
static ThemeData get lightTheme {
  return ThemeData(
    primaryColor: Color(0xFF2563eb),
    // ... autres couleurs
  );
}
```

## Déploiement

### React Native

#### iOS
```bash
# Générer le build
eas build --platform ios

# Soumettre à l'App Store
eas submit --platform ios
```

#### Android
```bash
# Générer l'APK/AAB
eas build --platform android

# Soumettre au Play Store
eas submit --platform android
```

### Flutter

#### iOS
```bash
flutter build ios --release
open ios/Runner.xcworkspace
# Utilisez Xcode pour publier
```

#### Android
```bash
flutter build apk --release
flutter build appbundle --release
# Utilisez Play Console pour publier
```

## Dépannage

### Erreurs Courantes

#### 1. CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:** Configurez CORS sur votre serveur Odoo

#### 2. Authentication Failed
```
Authentication failed: Invalid credentials
```
**Solution:** Vérifiez l'URL, la base de données et les identifiants

#### 3. Model Not Found
```
Model 'model.name' not found
```
**Solution:** Vérifiez que le module Odoo est installé et que le modèle existe

#### 4. Permission Denied
```
Access Denied
```
**Solution:** Vérifiez les permissions dans `ir.model.access.csv`

### Debug Mode

**React Native:**
```bash
# Activer le debug
npx react-native log-android  # Android
npx react-native log-ios      # iOS
```

**Flutter:**
```bash
# Activer le debug
flutter run --debug
flutter logs
```

## Bonnes Pratiques

### Sécurité

1. **Ne jamais stocker les mots de passe en clair**
2. **Utiliser HTTPS** pour toutes les communications
3. **Implémenter la validation côté serveur**
4. **Limiter les permissions** au strict nécessaire
5. **Chiffrer les données sensibles** en local

### Performance

1. **Implémenter la pagination** pour les listes longues
2. **Utiliser le cache** intelligemment
3. **Optimiser les images** (compression, lazy loading)
4. **Minimiser les appels API** (batching)
5. **Implémenter le mode offline** avec synchronisation

### UX/UI

1. **Feedback visuel** pour toutes les actions
2. **Messages d'erreur clairs** et actionnables
3. **Loading states** pour les opérations longues
4. **Animations fluides** mais subtiles
5. **Design responsive** sur tous les écrans

## Support

Pour toute question ou problème:
1. Consultez cette documentation
2. Vérifiez les logs de l'application
3. Testez la connexion à Odoo avec Postman
4. Vérifiez les permissions du module

---

*Génération d'applications mobiles natives connectées à Odoo 19 EE*
