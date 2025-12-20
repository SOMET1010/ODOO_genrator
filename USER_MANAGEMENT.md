# Système de Gestion des Profils et des Droits

## Vue d'ensemble

Le système de gestion des profils et des droits permet de:
- Créer et gérer des comptes utilisateurs
- Gérer les profils utilisateurs (nom, entreprise, téléphone)
- Attribuer des rôles aux utilisateurs
- Contrôler l'accès aux fonctionnalités selon les permissions

## Architecture

### Tables de Base de Données

1. **user_profiles** - Informations de profil utilisateur
   - `id` - Référence à auth.users
   - `full_name` - Nom complet
   - `company` - Entreprise (optionnel)
   - `phone` - Téléphone (optionnel)
   - `avatar_url` - URL de l'avatar (optionnel)

2. **roles** - Rôles système
   - `id` - Identifiant unique
   - `name` - Nom du rôle (Admin, Developer, Viewer)
   - `description` - Description du rôle

3. **permissions** - Permissions disponibles
   - `id` - Identifiant unique
   - `name` - Nom de la permission
   - `resource` - Ressource concernée (modules, projects, users)
   - `action` - Action autorisée (create, read, update, delete)

4. **user_roles** - Attribution des rôles aux utilisateurs
   - `user_id` - Référence à l'utilisateur
   - `role_id` - Référence au rôle
   - `assigned_by` - Qui a attribué le rôle
   - `assigned_at` - Date d'attribution

5. **role_permissions** - Permissions par rôle
   - `role_id` - Référence au rôle
   - `permission_id` - Référence à la permission

## Rôles par Défaut

### 1. Admin
- **Description**: Accès complet au système
- **Permissions**: Toutes les permissions
- **Accès**:
  - Créer, modifier, supprimer des modules
  - Créer, modifier, supprimer des projets
  - Gérer les utilisateurs et leurs rôles
  - Voir tous les profils utilisateurs

### 2. Developer
- **Description**: Peut créer et gérer des modules Odoo
- **Permissions**: Toutes les permissions sur modules et projets
- **Accès**:
  - Créer, modifier, supprimer ses modules
  - Créer, modifier, supprimer ses projets
  - Voir son propre profil

### 3. Viewer
- **Description**: Accès en lecture seule
- **Permissions**: Lecture seule sur modules et projets
- **Accès**:
  - Voir les modules et projets
  - Voir son propre profil

## Utilisation

### Pour les Utilisateurs

#### Inscription
1. Cliquez sur "Connexion" dans la barre de navigation
2. Cliquez sur "Pas de compte? S'inscrire"
3. Remplissez:
   - Nom complet
   - Email
   - Mot de passe (minimum 6 caractères)
   - Confirmation du mot de passe
4. Un profil est automatiquement créé avec le rôle "Developer"

#### Connexion
1. Cliquez sur "Connexion"
2. Entrez votre email et mot de passe
3. Vous êtes redirigé vers l'application

#### Gestion du Profil
1. Cliquez sur l'icône utilisateur (une fois connecté)
2. Sélectionnez "Mon Profil"
3. Modifiez vos informations:
   - Nom complet
   - Entreprise
   - Téléphone
4. Cliquez sur "Enregistrer"

### Pour les Administrateurs

#### Accès à la Gestion des Utilisateurs
1. Cliquez sur l'icône utilisateur
2. Sélectionnez "Gestion des Utilisateurs"
3. Vous verrez la liste de tous les utilisateurs

#### Attribution de Rôles
1. Dans la liste des utilisateurs, trouvez l'utilisateur concerné
2. Cliquez sur "Assigner un rôle"
3. Sélectionnez le rôle souhaité dans le menu déroulant
4. Le rôle est immédiatement attribué

#### Retrait de Rôles
1. Localisez l'utilisateur dans la liste
2. Cliquez sur l'icône de suppression (poubelle) à côté du rôle
3. Le rôle est immédiatement retiré

#### Recherche d'Utilisateurs
- Utilisez la barre de recherche en haut de la fenêtre
- Recherchez par email ou nom complet

## Sécurité

### Row Level Security (RLS)

Toutes les tables sont protégées par RLS:

- **user_profiles**: Les utilisateurs peuvent voir et modifier uniquement leur propre profil. Les admins peuvent voir tous les profils.
- **roles**: Tous les utilisateurs authentifiés peuvent voir les rôles. Seuls les admins peuvent les modifier.
- **permissions**: Tous les utilisateurs authentifiés peuvent voir les permissions. Seuls les admins peuvent les modifier.
- **user_roles**: Les utilisateurs peuvent voir leurs propres rôles. Seuls les admins peuvent assigner/retirer des rôles.
- **role_permissions**: Tous les utilisateurs authentifiés peuvent voir les associations. Seuls les admins peuvent les modifier.

### Fonctions Helper

#### is_admin(user_id)
Vérifie si un utilisateur est administrateur.

#### has_permission(user_id, permission_name)
Vérifie si un utilisateur possède une permission spécifique.

#### get_user_permissions(user_id)
Retourne toutes les permissions d'un utilisateur.

#### get_all_users_with_roles()
Retourne tous les utilisateurs avec leurs rôles (admin uniquement).

## Premier Admin

Par défaut, les nouveaux utilisateurs reçoivent le rôle "Developer".

Pour créer le premier administrateur:
1. Créez un compte normalement
2. Connectez-vous à la base de données Supabase
3. Exécutez la requête SQL suivante (remplacez l'email par celui de votre compte):

```sql
-- Trouver l'ID de l'utilisateur
SELECT id FROM auth.users WHERE email = 'votre@email.com';

-- Trouver l'ID du rôle Admin
SELECT id FROM roles WHERE name = 'Admin';

-- Assigner le rôle Admin
INSERT INTO user_roles (user_id, role_id)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'votre@email.com'),
  (SELECT id FROM roles WHERE name = 'Admin')
);
```

## Extensions Futures

Le système peut être étendu avec:
- Permissions personnalisées par projet
- Groupes d'utilisateurs
- Délégation temporaire de permissions
- Audit trail des changements de permissions
- Notification des changements de rôle
- Permissions granulaires par module
