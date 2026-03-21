# NeoGest - Système de Gestion d'Entrepôt

NeoGest est une solution complète de gestion d'entrepôt utilisant une architecture microservices pour le backend et Angular (PrimeNG) pour le frontend.

## Architecture

- **Backend** : ASP.NET Core 8.0, MongoDB, Redis, JWT, RabbitMQ (MassTransit).
- **Frontend** : Angular 18+, PrimeNG v18.

## Fonctionnalités implémentées

### Authentification & Autorisation
- Connexion sécurisée avec JWT.
- Refresh Tokens gérés via Redis.
- Rôles : **Admin**, **HubManager**, **HubAgent**.
- Redirection basée sur les rôles après connexion.
- Accès universel au profil (`/me`) pour tous les utilisateurs authentifiés.

### Gestion des Utilisateurs (Admin uniquement)
- Liste complète des employés.
- Création de nouveaux employés avec attribution de rôle.
- Modification des informations et des tags RFID.
- Activation/Désactivation des comptes.
- Changement de mot de passe forcé par l'admin.

### Gestion des Rôles (Admin uniquement)
- Interface dédiée pour la gestion des rôles.
- Ajout, modification et suppression de rôles directement depuis l'interface.

## Installation et Lancement

### Backend
1. Assurez-vous que MongoDB, Redis et RabbitMQ sont lancés localement.
2. Naviguez vers `Backend/NeoGest.Api/NeoGest.UserOrchestration`.
3. Exécutez `dotnet run`.
   - L'API est accessible sur `http://localhost:5219`.

### Frontend
1. Naviguez vers `Frontend`.
2. Exécutez `npm install` (si nécessaire).
3. Exécutez `npm run start` ou `npx ng serve`.
   - L'application est accessible sur `http://localhost:4200`.

## Identifiants par défaut
- **Email** : `admin@neogest.com`
- **Mot de passe** : `Admin123!`
