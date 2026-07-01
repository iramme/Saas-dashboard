# 📊 DataMind — SaaS Analytics Dashboard

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green.svg)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

> **Une plateforme SaaS complète d'analyse de données** — Upload, visualisez et analysez vos fichiers CSV/Excel en quelques secondes.

---

## ✨ **Fonctionnalités**

| Fonctionnalité | Description |
|----------------|-------------|
| 🔐 **Authentification** | Inscription et connexion sécurisées avec JWT |
| 📁 **Upload de fichiers** | Support CSV, XLSX, XLS avec drag & drop |
| 📊 **Analyse automatique** | Statistiques, corrélations et distributions |
| 📈 **Visualisations** | Graphiques à barres, courbes, circulaires |
| 📄 **Export de rapports** | Téléchargez vos analyses en PDF et JSON |
| 🌓 **Thème sombre/clair** | Basculez entre les modes selon vos préférences |
| 👤 **Gestion de profil** | Modifiez vos informations personnelles |

---

## 🏗️ **Architecture technique**
─────────────────────────────────────────────────────────────┐
│ FRONTEND (Next.js 14) │
│ • Interface utilisateur moderne │
│ • Graphiques interactifs (Recharts) │
│ • Authentification JWT │
│ • Upload de fichiers drag & drop │
└─────────────────────┬───────────────────────────────────────┘
│ API REST
▼
┌─────────────────────────────────────────────────────────────┐
│ BACKEND (FastAPI) │
│ • API REST sécurisée │
│ • Analyse de données (Pandas) │
│ • Génération de statistiques │
│ • Export PDF (ReportLab) │
└─────────────────────┬───────────────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────────────┐
│ BASE DE DONNÉES (SQLite) │
│ • Utilisateurs │
│ • Fichiers uploadés │
│ • Résultats d'analyse │
└─────────────────────────────────────────────────────────────┘


---

## 🛠️ **Technologies utilisées**

### Frontend
- **Next.js 14** — Framework React moderne
- **TypeScript** — Typage statique
- **Tailwind CSS** — Styling utilitaire
- **Recharts** — Graphiques interactifs
- **React Hook Form** — Gestion des formulaires
- **Axios** — Appels API
- **React Dropzone** — Upload de fichiers

### Backend
- **FastAPI** — API REST performante
- **SQLAlchemy** — ORM pour la base de données
- **Pandas** — Analyse de données
- **ReportLab** — Génération de PDF
- **JWT** — Authentification sécurisée
- **bcrypt** — Hashage des mots de passe

---

## 🚀 **Installation et démarrage**

### 📋 Prérequis
- **Node.js** 18+ ([Télécharger](https://nodejs.org))
- **Python** 3.10+ ([Télécharger](https://python.org))
- **Yarn** ou **npm** ([Installation](https://yarnpkg.com))

### 1️⃣ Cloner le projet
```bash
git clone https://github.com/iramme/saas-dashboard.git
cd saas-dashboard
```
### 2️⃣ Installer le backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Sur Windows
# source venv/bin/activate  # Sur Mac/Linux

pip install -r requirements.txt
```
### 3️⃣ Configurer le backend
```bash
Créez un fichier .env dans le dossier backend :

env
DATABASE_URL=sqlite:///./saas_dashboard.db
SECRET_KEY=votre_secret_key_tres_long_ici
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
 ```
### 4️⃣ Lancer le backend
```bash
uvicorn app.main:app --reload --port 8000
 ```
### 5️⃣ Installer le frontend
```bash
cd ../frontend
yarn install
# ou
npm install
```
### 6️⃣ Lancer le frontend
```bash
yarn dev
# ou
npm run dev
```
### 7️⃣ Accéder à l'application
```bash
Frontend : http://localhost:3000

API Documentation : http://localhost:8000/docs
```
