# NeoGest — User Orchestration API

Le microservice **User Orchestration** gère l'authentification, les sessions et la gestion des utilisateurs pour la plateforme NeoGest. Il est bâti avec ASP.NET Core 8 et interagit avec **MongoDB** (Identity) pour le stockage des profils, **Redis** pour la gestion de l'état des sessions et **RabbitMQ** (via MassTransit) pour les futurs événements asynchrones.

## Fonctionnalités Principales
- **Authentification JWT Bearer** : Génération et validation de jetons (Access Token & Refresh Token).
- **ASP.NET Core Identity (MongoDB)** : Gestion sécurisée des mots de passe, verrouillage des comptes.
- **Sessions & Sécurité (Redis)** :
  - Stockage des Refresh Tokens actifs (Device ID complet).
  - "Blacklisting" des Access Tokens lors d'une déconnexion (Logout).
- **Architecture Propre** : Séparation en couches (Controllers, Services, Repository).

## Prérequis d'Infrastructure (Docker)
Assurez-vous d'avoir lancé l'infrastructure via Docker Compose (ou équivalent) avant de démarrer ce microservice :
- **MongoDB** sur `localhost:27017` (Admin: `admin` / Password: `admin123`)
- **Redis** sur `localhost:6379`
- **RabbitMQ** sur `localhost:5672` (Guest: `guest` / Password: `guest`)

## Rôles du Système
- **Admin** : Gestion complète des utilisateurs (Ajout, Modification, Statut, RFID).
- **Manager Entrepot** : Orchestration logistique (Authentification & Pointage).
- **Agent Entrepot** : Opérations de terrain (Authentification & Pointage).

## Usage de l'API (Endpoints)
Une fois l'application démarrée (`dotnet run`), Swagger est disponible sur [http://localhost:5219/swagger](http://localhost:5219/swagger).

### Authentification
- `POST /neogest/api/user/login` : Connecter un utilisateur et recevoir les jetons JWT.
- `POST /neogest/api/user/logout` : Révoquer la session active.
- `GET /neogest/api/user/me` : Obtenir le profil de l'utilisateur connecté.

### Gestion (Admin uniquement)
- `POST /neogest/api/user/AddEmployee` : Créer un nouvel utilisateur.
- `PUT /neogest/api/user/{userId}` : Modifier les informations d'un utilisateur.
- `PATCH /neogest/api/user/{userId}/status?canLogin=true|false` : Activer/Désactiver un compte.
- `PATCH /neogest/api/user/{userId}/rfid` : Mettre à jour le badge RFID.
- `PUT /neogest/api/user/admin/change-password/{userId}` : Forcer le changement de mot de passe.

## Démarrage Rapide (Développement)
1. Configurez les chaînes de connexion dans `appsettings.json` ou `appsettings.Development.json` si vos ports Docker diffèrent.
2. Exécutez le projet :
   ```bash
   dotnet build
   dotnet run
   ```
3. L'API est accessible (par défaut) sur le port HTTP mentionné dans les logs de démarrage.
