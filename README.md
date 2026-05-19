# MediFlow : Plateforme Multi-Agents d'Orientation Clinique

> ⚠️ **Avertissement éthique et légal :** Ce projet est un EXERCICE ACADÉMIQUE de simulation d'orientation clinique. Il ne s'agit en aucun cas d'un dispositif médical réel. Ce système ne remplace pas une consultation médicale, un diagnostic ou l'avis d'un professionnel de santé.

## 🩺 Description du projet

MediFlow est un système expert d'orientation clinique s'appuyant sur une architecture de micro-services et une orchestration d'agents intelligents (LLM). L'objectif est de simuler un parcours patient structuré, de la collecte des symptômes à la génération d'un rapport médical validé par un humain.

### Architecture Technique
L'écosystème repose sur quatre piliers technologiques :
- **LangGraph (Orchestration Agentique)** : Gestion d'un graphe d'état cyclique avec support du "Human-in-the-Loop".
- **FastAPI (Backend)** : Exposition du workflow via une API REST sécurisée et réactive.
- **MCP (Model Context Protocol)** : Serveur de connaissances médicales standardisé permettant aux agents d'interroger des bases de données de référence.
- **React 18 & Tailwind CSS** : Interface utilisateur moderne, épurée et responsive.

---

## 🤖 Système Multi-Agents (LangGraph)

Le cœur du système est un graphe d'état (`StateGraph`) composé de plusieurs agents spécialisés :

1.  **Agent Superviseur** : Décide de la prochaine étape du workflow en fonction de l'état actuel.
2.  **Agent de Diagnostic** : Pose jusqu'à 5 questions cliniques pertinentes pour affiner le cas.
3.  **Agent de Référence (via MCP)** : Utilise l'outil `medical_reference_lookup` pour enrichir l'analyse avec des données médicales.
4.  **Revue Médecin (Human-In-The-Loop)** : Interruption systématique du graphe pour permettre à un professionnel de santé de valider ou modifier la stratégie thérapeutique.
5.  **Agent de Rapport** : Génère une synthèse clinique structurée finale (Motif de consultation, Analyse, Recommandations).

---

## 🛠️ Installation et Configuration

### Prérequis
- Python 3.11+
- Node.js 18+
- Clé API OpenAI (définie dans `backend/.env`)

### 1. Serveur de Connaissances MCP
```bash
cd mcp_server
python -m venv venv
source venv/bin/activate  # Sur Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Backend FastAPI
```bash
cd backend
python -m venv .venv
source .venv/bin/activate # Sur Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Frontend React
```bash
cd frontend
npm install
```

---

## 🚀 Lancement Rapide

Un script de lancement automatisé est disponible à la racine du projet :

```bash
# Pour lancer les 3 services simultanément (Mac/Linux)
./launch.sh
```

Ou manuellement dans 3 terminaux séparés :
1.  **Serveur MCP** (Port 8001) : `cd mcp_server && source venv/bin/activate && python server.py`
2.  **Backend** (Port 8000) : `cd backend && source .venv/bin/activate && python -m uvicorn app.api:app --reload --port 8000`
3.  **Frontend** (Port 5173) : `cd frontend && npm run dev`

Accès Web : **[http://127.0.0.1:5173](http://127.0.0.1:5173)**

---

## 🧪 Scénarios de Validation (Cahier des Charges)

Le système a été validé sur trois cas d'usage types :

| Cas | Profil Patient | Symptômes | Objectif Technique |
| :--- | :--- | :--- | :--- |
| **1** | A. Benali (34 ans) | Toux, fièvre modérée | Détection catégorie "Respiratoire" |
| **2** | J. Dupont (65 ans) | Douleur thoracique, sueurs | Gestion des "Red Flags" (Cardiaque) |
| **3** | S. Martin (22 ans) | Fatigue, stress | Gestion des cas bénins (Général) |

---

## 📋 Critères d'Évaluation Respectés
- [x] **Architecture modulaire** (Séparation Backend/Frontend/MCP).
- [x] **LangGraph** : Implémentation du Human-in-the-Loop et Checkpointing.
- [x] **MCP Server** : Utilisation d'outils externes pour l'accès aux connaissances.
- [x] **Design Premium** : UX moderne inspirée des standards cliniques (MediFlow).
- [x] **Persistence** : Conservation de l'historique des consultations en local.

---
*Projet réalisé dans le cadre de l'évaluation Système Multi-Agents Médical.*

