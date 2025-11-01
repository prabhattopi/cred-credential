# Cred Credential — Credential Issuance & Verification System

A microservice-based application for issuing and verifying JSON credentials, designed to be deployed on Kubernetes.

## Table of Contents
- Architecture
- Key Features
- Tech Stack
- Getting Started
  - Prerequisites
  - Local Development
  - Docker Compose
- Cloud Deployment
  - Render + Vercel
  - Kubernetes
- Testing & Deliverables
- API Endpoints
- Environment Variables

## 🏛️ Architecture

The system consists of three main components: an **Issuance Service**, a **Verification Service**, and a **React Frontend**. Backend services are containerized Node.js apps that persist data in separate SQLite databases.

<details>
<summary><strong>View Architecture Diagram</strong></summary>

```mermaid
flowchart LR
  subgraph "User Facing (Vercel)"
    A[React Frontend]
  end

  subgraph "Kubernetes Cluster"
    B[Issuance Service]
    C[Verification Service]
    D[issuance.sqlite]
    E[verification.sqlite]

    B -- "persists" --> D
    C -- "caches" --> E
  end

  A -- "POST /api/issue" --> B
  A -- "POST /api/verify" --> C
  C -- "GET /api/issued/:id (Read-only)" --> B
```

</details>

### Data Flow
1. User submits a credential request from the React frontend to the Issuance Service.  
2. Issuance Service generates a SHA-256 hash of the canonical JSON payload, stores the credential idempotently, and returns a success with a worker-id (derived from the Kubernetes Pod name).  
3. For verification, the frontend posts the credential to the Verification Service.  
4. Verification Service computes the hash, queries Issuance Service to confirm validity, and caches the result locally.

## ✨ Key Features
- Idempotent issuance using SHA-256 of canonical JSON to prevent duplicates.  
- Service decoupling: Issuance and Verification each have their own database.  
- Smart caching in the Verification service to reduce load on Issuance.  
- Kubernetes native: WORKER_ID sourced from Pod name via Downward API.  
- Persistent storage via PVCs to survive pod restarts.  
- Modern frontend built with React, TypeScript, and Vite.

## 🛠️ Tech Stack
- Backend: Node.js, TypeScript, Express.js  
- Frontend: React, TypeScript, Vite, CSS Modules  
- Database: SQLite (better-sqlite3)  
- DevOps: Docker, Docker Compose, Kubernetes, Kustomize  
- Platform: Render (Backend), Vercel (Frontend)

## 🚀 Getting Started

### Prerequisites
- Node.js v18+  
- Docker & Docker Compose  
- kubectl and a Kubernetes cluster (Minikube, Kind, etc.)

### Local Development

Clone the repository:
```bash
git clone <your-repo-url>
cd kube-credential
```

Install backend dependencies:
```bash
npm install
```

Run services in separate terminals:
Terminal 1 — Issuance Service:
```bash
npm run dev:issuance
```
Terminal 2 — Verification Service:
```bash
npm run dev:verification
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```
Note: Configure VITE_API_ISSUANCE and VITE_API_VERIFICATION in frontend/.env.local or use the Vite proxy.

### Docker Compose

Build and run all services:
```bash
docker compose up --build
```
Services:
- Frontend: http://localhost:5173  
- Issuance API: http://localhost:3001  
- Verification API: http://localhost:3002

## ☁️ Cloud Deployment

### Render + Vercel
- Deploy both backends as separate Web Services on Render (point to repo, set root directories). Render uses the provided Dockerfile.  
- Deploy frontend on Vercel (root: frontend/).  
- Set environment variables on Vercel:
  - VITE_API_ISSUANCE=https://your-issuance-service.onrender.com
  - VITE_API_VERIFICATION=https://your-verification-service.onrender.com
- Configure CORS_ORIGIN in Render services to allow your Vercel domain.

### Kubernetes
The k8s/ directory includes manifests and kustomize overlays.

Apply base manifests:
```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/storageclass.yaml
kubectl apply -f k8s/pvc-issuance.yaml
kubectl apply -f k8s/pvc-verification.yaml
kubectl apply -f k8s/issuance-deployment.yaml
kubectl apply -f k8s/issuance-service.yaml
kubectl apply -f k8s/verification-deployment.yaml
kubectl apply -f k8s/verification-service.yaml
kubectl apply -f k8s/ingress.yaml
```

Apply overlays with kustomize:
```bash
# Dev
kubectl apply -k k8s/overlays/dev

# Prod
kubectl apply -k k8s/overlays/prod
```

## 🧪 Testing & Deliverables

### Unit Tests
- Issuance Service: tests ensure idempotent issuance.  
- Verification Service: tests cover full flow:
  - Unknown credential => invalid.  
  - After issuance => valid.  
  - Subsequent verification hits the cache.

### Expected Deliverables
- Screencasts/screenshots showing:
  - Successful issuance with worker-id.  
  - Successful verification showing valid, worker-id, timestamp.  
  - Re-verification that uses cache.  
- Health check outputs from /healthz for both services on Render.  
- Kubernetes status: output of `kubectl get pods,svc,ingress -n kube-credential`.

## API Endpoints (summary)
- POST /api/issue — Issue a credential.  
- POST /api/verify — Verify a credential.  
- GET /api/issued/:id — Read-only, used by Verification service to confirm issuance.

## Environment Variables (high level)
- ISSUANCE_DB_PATH — path to issuance SQLite file.  
- VERIFICATION_DB_PATH — path to verification SQLite file.  
- CORS_ORIGIN — allowed frontend origin.  
- WORKER_ID — injected via Downward API in Kubernetes.  
- PORT — service port.

---
# Thank You