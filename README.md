# Chronic Frontend (React + Vite)

Ce frontend est **calé sur ton backend Spring Boot** (JWT + endpoints `/api/...`).

## Prérequis
- Node.js 18+ (ou 20+)
- Backend lancé (par défaut `http://localhost:8080`)

## Lancer le front
```bash
cd chronic-frontend
npm install
npm run dev
```
Le front tourne sur `http://localhost:3000` (exprès, pour matcher le CORS backend).

## Configuration (optionnel)
Si ton backend n'est pas sur 8080, crée un fichier `.env` à la racine :
```
VITE_API_BASE_URL=http://localhost:8080
```

## Authentification
- Login : `POST /api/auth/login` → renvoie un JWT (string)
- Register : `POST /api/auth/register` → renvoie un JWT (string)

Le token est envoyé automatiquement dans `Authorization: Bearer ...`.

## ⚠️ Point à améliorer côté backend (recommandé)
Ton front récupère l'utilisateur connecté en faisant :
`GET /api/users` puis filtre par email (pris depuis le token).

👉 Idéal : ajoute un endpoint
`GET /api/users/me` (authentifié) qui retourne l'utilisateur connecté.

## Pages
- /login
- /register
- /dashboard
- /vitals
- /treatments
- /alerts
- /messages
