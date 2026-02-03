# 🚗 Garage Simulation

Application web de gestion d'un garage automobile avec simulation de réparations.

## 📋 Fonctionnalités

- **Authentification** : Login / Logout sécurisé
- **Gestion des clients** : CRUD complet
- **Gestion des voitures** : CRUD complet avec association aux clients
- **Gestion des interventions** : Vidange, freins, pneus, etc.
- **Gestion des réparations** : Avec règle métier **maximum 2 réparations simultanées**
- **Statistiques** : Montant total des interventions, nombre de clients
- **Indicateur visuel** : Places disponibles dans le garage

## 🏗️ Architecture

```
garage-simulation/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Models/
│   │   └── Exceptions/
│   ├── database/migrations/
│   ├── routes/api.php
│   └── Dockerfile
├── frontend/                # Vue.js
│   ├── src/
│   │   ├── views/
│   │   ├── stores/
│   │   ├── services/
│   │   └── layouts/
│   └── Dockerfile
└── docker-compose.yml
```

## 🚀 Démarrage

### Prérequis
- Docker & Docker Compose
- Git

### Installation

```bash
# 1. Cloner le projet
cd garage-simulation

# 2. Copier le fichier d'environnement
cp backend/.env.example backend/.env

# 3. Démarrer les conteneurs
docker-compose up -d --build

# 4. Installer les dépendances Laravel
docker-compose exec app composer install

# 5. Générer la clé d'application
docker-compose exec app php artisan key:generate

# 6. Exécuter les migrations
docker-compose exec app php artisan migrate

# 7. Exécuter les seeders
docker-compose exec app php artisan db:seed
```

### Accès

- **Frontend Vue.js** : http://localhost:3000
- **API Laravel** : http://localhost:8000/api
- **Base de données** : localhost:5432

### Identifiants de test

- **Admin** : admin@garage.com / password
- **User** : user@garage.com / password

## 📡 API Endpoints

### Authentication

```bash
# Login
POST /api/login
{
    "email": "admin@garage.com",
    "password": "password"
}

# Logout
POST /api/logout
Authorization: Bearer {token}

# User info
GET /api/user
Authorization: Bearer {token}
```

### Clients

```bash
# Liste des clients
GET /api/clients

# Créer un client
POST /api/clients
{
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@email.com",
    "telephone": "0601020304"
}

# Modifier un client
PUT /api/clients/{id}

# Supprimer un client
DELETE /api/clients/{id}
```

### Voitures

```bash
# Liste des voitures
GET /api/voitures

# Créer une voiture
POST /api/voitures
{
    "client_id": 1,
    "marque": "Renault",
    "modele": "Clio",
    "immatriculation": "AB-123-CD",
    "annee": 2020,
    "couleur": "Bleu"
}
```

### Interventions

```bash
# Liste des interventions
GET /api/interventions

# Créer une intervention
POST /api/interventions
{
    "nom": "Vidange",
    "description": "Vidange huile moteur",
    "prix": 89.90,
    "duree": 3600
}
```

### Réparations

```bash
# Liste des réparations
GET /api/reparations

# Filtrer par statut
GET /api/reparations?statut=en_cours

# Créer une réparation
POST /api/reparations
{
    "voiture_id": 1,
    "description_panne": "Bruit au freinage",
    "intervention_ids": [1, 2]
}

# Démarrer une réparation
POST /api/reparations/{id}/demarrer

# Terminer une réparation
POST /api/reparations/{id}/terminer

# Status du garage
GET /api/garage-status
```

### Statistiques

```bash
# Statistiques générales
GET /api/statistiques
# Retourne: montant_total, nombre_clients, reparations par statut
```

## 🔧 Règle métier principale

**Maximum 2 réparations simultanées**

- Une réparation ne peut passer en statut `en_cours` que si moins de 2 réparations sont déjà en cours
- L'API retourne une erreur si on tente de démarrer une 3ème réparation
- L'indicateur visuel affiche le nombre de places disponibles (0, 1 ou 2)

## 🛠️ Commandes Docker utiles

```bash
# Voir les logs
docker-compose logs -f

# Arrêter les conteneurs
docker-compose down

# Reconstruire
docker-compose up -d --build

# Accéder au conteneur Laravel
docker-compose exec app bash

# Exécuter des commandes Artisan
docker-compose exec app php artisan migrate:fresh --seed
```

## 📊 Schéma de la base de données

### Users
| Champ | Type | Description |
|-------|------|-------------|
| id | bigint | Clé primaire |
| name | string | Nom de l'utilisateur |
| email | string | Email unique |
| password | string | Mot de passe hashé |
| role | enum | admin / user |

### Clients
| Champ | Type | Description |
|-------|------|-------------|
| id | bigint | Clé primaire |
| nom | string | Nom du client |
| prenom | string | Prénom |
| email | string | Email unique |
| telephone | string | Téléphone |
| adresse | text | Adresse |

### Voitures
| Champ | Type | Description |
|-------|------|-------------|
| id | bigint | Clé primaire |
| client_id | bigint | FK vers clients |
| marque | string | Marque du véhicule |
| modele | string | Modèle |
| immatriculation | string | Plaque unique |
| annee | integer | Année |
| couleur | string | Couleur |

### Interventions
| Champ | Type | Description |
|-------|------|-------------|
| id | bigint | Clé primaire |
| nom | string | Nom de l'intervention |
| description | text | Description |
| prix | decimal | Prix en € |
| duree | integer | Durée en secondes |

### Reparations
| Champ | Type | Description |
|-------|------|-------------|
| id | bigint | Clé primaire |
| voiture_id | bigint | FK vers voitures |
| description_panne | text | Description du problème |
| statut | enum | en_attente / en_cours / terminee |
| date_debut | timestamp | Date de début |
| date_fin | timestamp | Date de fin |
| montant_total | decimal | Montant calculé |

## 📝 License

MIT License
