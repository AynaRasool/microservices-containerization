# Microservices & Containerization

# Week 1 – Microservices & Containerization Foundation

## 1. Project Overview

This project demonstrates the development and containerization of two independent microservices using **Node.js, Express.js, and Docker**.

The project consists of:

- **Frontend Service:** An HTTP service that provides health-check and service information endpoints.
- **Backend Service:** A JSON API that provides health-check and service information endpoints.

Each service has its own source code, dependencies, Dockerfile, and Docker image. Both services can run independently in separate Docker containers.

## 2. Architecture

```mermaid
flowchart TD
    A[Client] --> B[Frontend Container - Port 3000]
    A --> C[Backend Container - Port 4000]
```

## 3. Technologies Used

- Node.js
- Express.js
- Docker
- Docker Multi-Stage Builds
- Alpine Linux
- Git and GitHub

## 4. Prerequisites & Tool Versions

The following tools were used during development:

| Tool | Installed Version |
|---|---|
| WSL | 3.0.5.0 |
| Docker | 29.6.2 |
| Node.js | v22.15.0 |
| npm | 11.6.4 |
| kubectl Client | v1.36.1 |
| Kustomize | v5.8.1 |
| Helm | v4.3.2 |
| Terraform | v1.16.4 |

## 5. Project Structure

```text
Microservices-Containerization/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── helm/
│   └── microservices/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
│           ├── backend-authorization.yaml
│           ├── backend-deployment.yaml
│           ├── backend-server.yaml
│           ├── backend-service.yaml
│           ├── frontend-deployment.yaml
│           └── frontend-service.yaml
│
├── kubernetes/
│   ├── kind-config.yaml
│   ├── argocd/
│   │   └── application.yaml
│   ├── kong/
│   │   └── kong.yml
│   └── security/
│       └── mtls-policy.yaml
│
├── monitoring/
│   ├── RUNBOOK.md
│   ├── alertmanager/
│   │   └── alertmanager.yml
│   ├── grafana/
│   │   ├── dashboards/
│   │   │   └── microservices-dashboard.json
│   │   └── provisioning/
│   │       ├── dashboards/
│   │       │   └── dashboards.yml
│   │       └── datasources/
│   │           └── prometheus.yml
│   └── prometheus/
│       ├── alert-rules.yml
│       └── prometheus.yml
│
├── services/
│   ├── backend/
│   │   ├── src/
│   │   │   └── server.js
│   │   ├── test/
│   │   │   └── server.test.js
│   │   ├── .dockerignore
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── package-lock.json
│   │
│   └── frontend/
│       ├── src/
│       │   └── server.js
│       ├── test/
│       │   └── server.test.js
│       ├── .dockerignore
│       ├── Dockerfile
│       ├── package.json
│       └── package-lock.json
│
├── .gitignore
├── docker-compose.yml
├── package-lock.json
└── README.md

```

### Directory Description

| Directory/File | Purpose |
|---|---|
| `services/frontend` | Frontend Express microservice and Prometheus instrumentation |
| `services/backend` | Backend Express microservice and Prometheus instrumentation |
| `.github/workflows` | GitHub Actions CI pipeline |
| `helm/microservices` | Helm chart for Kubernetes deployment |
| `kubernetes/argocd` | Argo CD GitOps application configuration |
| `monitoring/prometheus` | Prometheus scrape configuration and alert rules |
| `monitoring/grafana` | Grafana dashboard and provisioning configuration |
| `monitoring/alertmanager` | Alertmanager configuration |
| `monitoring/screenshots` | Monitoring and alert-testing evidence |
| `monitoring/RUNBOOK.md` | Monitoring operations and troubleshooting guide |
| `docker-compose.yml` | Local observability stack deployment |



## 6. Service Endpoints

Both services provide two endpoints:

| Service | Endpoint | Port |
|---|---|---:|
| Frontend | `/health` | 3000 |
| Frontend | `/info` | 3000 |
| Backend | `/health` | 4000 |
| Backend | `/info` | 4000 |

## 7. Docker Implementation

Both services use multi-stage Docker builds.

**Key Docker features:**

- Lightweight `node:22-alpine` base image.
- Separate builder and production stages.
- Production dependencies installed using `npm ci --omit=dev`.
- `.dockerignore` files to exclude unnecessary files.
- Non-root user with UID `1001`.
- Separate Docker images for both services.

## 8. Build Docker Images

Run these commands from the project root directory.

**Frontend:**

```bash
docker build -t frontend-service:v1 ./services/frontend
```

**Backend:**

```bash
docker build -t backend-service:v1 ./services/backend
```

## 9. Run Docker Containers

**Frontend:**

```bash
docker run -d --name frontend-container -p 3000:3000 frontend-service:v1
```

**Backend:**

```bash
docker run -d --name backend-container -p 4000:4000 backend-service:v1
```

If you have already created containers with these names, remove them before running the commands again:

```bash
docker rm -f frontend-container backend-container
```

## 10. Verify Running Containers

Check whether both containers are running:

```bash
docker ps
```

## 11. Test API Endpoints

Use the following commands to test both services from Windows PowerShell.

**Frontend:**

```powershell
curl.exe http://localhost:3000/health
curl.exe http://localhost:3000/info
```

**Backend:**

```powershell
curl.exe http://localhost:4000/health
curl.exe http://localhost:4000/info
```

**Verification:** All four endpoints returned successful JSON responses when tested through the running Docker containers.

## 12. Container Security Verification

Both containers were configured to run as a non-root user.

**Verification commands:**

```bash
docker exec frontend-container id
docker exec backend-container id
```

**Verified output:**

```text
uid=1001(appuser) gid=101(appgroup) groups=101(appgroup)
```

Both containers successfully ran with **UID 1001**, satisfying the non-root user requirement.

## 13. Learning Outcomes

Through this project, I practiced:

- Building independent microservices.
- Creating and configuring Dockerfiles.
- Understanding multi-stage Docker builds.
- Building and tagging Docker images.
- Running and managing Docker containers.
- Testing HTTP endpoints using curl.
- Applying non-root container execution for better security.

---

# Week 2 – Helm, Service Mesh & mTLS

## 1. Overview

During Week 2, the frontend and backend microservices were deployed to a local Kubernetes cluster using Helm. Linkerd was integrated as the service mesh to provide mutual TLS (mTLS) between meshed workloads and identity-based authorization for service-to-service communication.

The backend was protected using Linkerd authorization policies so that only the authorized frontend workload could access it.

## 2. Technologies Used

- Kubernetes
- Kind (Kubernetes in Docker)
- Helm
- Linkerd Service Mesh
- Mutual TLS (mTLS)
- Kubernetes ServiceAccounts
- Server and ServerAuthorization policies
- PowerShell

## 3. Kubernetes Cluster

A local Kubernetes cluster was created using Kind.

**Cluster name:** `week2-cluster`

**Configuration file:**

```text
kubernetes/kind-config.yaml
```

The frontend and backend services were deployed inside the `microservices` namespace.

## 4. Helm Implementation

A Helm chart was created to manage the deployment of both microservices.

**Helm chart location:**

```text
helm/microservices/
```

The chart includes:

- `Chart.yaml` – Chart metadata and version.
- `values.yaml` – Configurable deployment values.
- `frontend-deployment.yaml` – Frontend Kubernetes Deployment.
- `frontend-service.yaml` – Frontend Kubernetes Service.
- `backend-deployment.yaml` – Backend Kubernetes Deployment.
- `backend-service.yaml` – Backend Kubernetes Service.

**Install the application:**

```powershell
helm install microservices ./helm/microservices --namespace microservices
```

**Validate the chart:**

```powershell
helm lint ./helm/microservices
```

**Check the release:**

```powershell
helm status microservices -n microservices
```

The Helm release was deployed successfully, and the chart passed validation.

## 5. Linkerd Service Mesh

Linkerd was installed to provide service mesh functionality and secure communication between the microservices.

The Linkerd CRDs and control plane were installed using the Linkerd CLI.

The `microservices` namespace was configured for automatic Linkerd proxy injection.

Both frontend and backend pods ran with two containers:

- Application container.
- Linkerd proxy sidecar.

This enabled service-to-service communication through the Linkerd service mesh.

## 6. mTLS Authorization Policy

A Linkerd `Server` policy was configured for the backend service on port `4000`.

The backend policy uses:

```yaml
accessPolicy: deny
```

This ensures that access is denied by default unless an authorization rule allows it.

A `ServerAuthorization` policy was also configured to allow access from the frontend ServiceAccount:

```yaml
client:
  meshTLS:
    serviceAccounts:
      - name: frontend
        namespace: microservices
```

**Security configuration:**

- Backend access is restricted by default.
- Frontend uses its dedicated ServiceAccount.
- Authorized frontend-to-backend traffic is allowed.
- Unauthorized meshed workloads are denied access.

## 7. Security Verification

Three tests were performed to verify the authorization policy.

### Test 1: Authorized Frontend Access

The frontend service accessed the backend `/info` endpoint.

**Result:**

```text
HTTP: 200

Response:
{"service":"backend","description":"Backend JSON API microservice","version":"1.0.0","port":"4000"}
```

The frontend was successfully authorized to access the backend.

### Test 2: Unauthorized Workload Access

An unauthorized meshed workload attempted to access the backend `/info` endpoint.

**Result:**

```text
HTTP/1.1 403 Forbidden
```

The unauthorized workload was successfully denied access.

### Test 3: Unauthorized Un-injected Workload

A separate workload without a Linkerd proxy sidecar attempted to access the backend `/info` endpoint.

**Result:**

```text
HTTP/1.1 403 Forbidden
```

The request was denied by the backend's Linkerd authorization policy.

## Week 2 – Final Verification and Results

### Deployment Verification

The frontend and backend microservices were successfully deployed using the parameterized Helm chart.

- Helm release: `microservices`
- Namespace: `microservices`
- Helm revision: `4`
- Frontend deployment: Successfully rolled out
- Backend deployment: Successfully rolled out
- Both application pods running with Linkerd sidecars (2/2 containers ready).

### Health Probes

Updated Kubernetes readiness and liveness probe configurations for both services.

| Setting | Value |
|---|---|
| Health endpoint | `/health` |
| Probe interval | 10 seconds |
| Probe timeout | 5 seconds |
| Failure threshold | 3 |

The probe timeout was increased from 1 to 5 seconds to improve tolerance under local cluster load.

### Linkerd Service Mesh and Security

Linkerd was installed using its CLI. Automatic sidecar injection was enabled for the `microservices` namespace.

Configured Linkerd resources:

- `Server`: backend-server
- `ServerAuthorization`: frontend-to-backend
- Backend access policy: deny by default
- Authorized identity: frontend ServiceAccount in the microservices namespace
- Authorization mechanism: Linkerd meshTLS identity-based authorization.

### Security Testing Results

| Test | Expected result | Actual result |
|---|---|---|
| Authorized frontend to backend `/info` | HTTP 200 | HTTP 200 |
| Unauthorized meshed workload to backend | HTTP 403 | HTTP 403 |
| Unauthorized un-injected workload to backend | HTTP 403 | HTTP 403 |

The tests demonstrate successful frontend communication and denial of unauthorized access.
The HTTP 403 responses demonstrate that unauthorized access was denied. The Linkerd meshTLS identity configuration and injected proxies provide the service-mesh security mechanism; the HTTP status codes alone are not independent proof of encrypted traffic.

### Final Helm Validation

- Helm chart lint validation completed successfully.
- Helm upgrade completed successfully (revision 4).
- Frontend and backend rollout status checks succeeded.
- Linkerd overall status checks passed, with a warning about control-plane proxy version status.

### Installation Note

Linkerd was installed using the Linkerd CLI rather than Helm. The application microservices themselves were packaged and deployed using Helm.

### Week 2 Outcome

Frontend and backend microservices are managed through a parameterized Helm chart and protected using Linkerd service-mesh identity-based authorization. Authorized communication and unauthorized access-denial tests were successfully demonstrated.

## 8. Learning Outcomes

Through Week 2, I practiced:

- Creating and managing Helm charts.
- Deploying microservices to Kubernetes using Helm.
- Working with a local Kind Kubernetes cluster.
- Installing and configuring Linkerd.
- Enabling automatic sidecar proxy injection.
- Understanding service mesh architecture.
- Configuring mTLS-based service authorization.
- Working with Kubernetes ServiceAccounts.
- Creating Linkerd Server and ServerAuthorization policies.
- Testing authorized and unauthorized service communication.

---


---

# Week 3 – Kong Gateway & CI/CD Pipeline

## 1. Overview

In Week 3, Kong API Gateway was deployed to manage access to the frontend microservice running inside Kubernetes.

API key authentication and rate limiting were configured to control access and limit excessive requests.

A GitHub Actions CI pipeline was also created to automate code validation, testing, Docker image building, and publishing images to GitHub Container Registry (GHCR).

## 2. Technologies Used

- Kong API Gateway
- Kubernetes and Kind
- Helm
- DB-less Configuration
- API Key Authentication
- Rate Limiting
- GitHub Actions
- GitHub Container Registry (GHCR)
- Docker
- Node.js

## 3. Kong Gateway Installation

Kong was installed in the existing Kind cluster using the official Kong Helm chart.

### Step 1: Add the Kong Helm Repository

```powershell
helm repo add kong https://charts.konghq.com
```

**Why:** Adds the official Kong chart repository so Helm can download and install Kong.

```powershell
helm repo update
```

**Why:** Updates the local list of available charts and their versions.

### Step 2: Check the Available Kong Chart

```powershell
helm search repo kong/kong
```

**Why:** Checks the available chart version before installation. Chart version `3.4.1` was selected.

### Step 3: Create the Kong Namespace

```powershell
kubectl create namespace kong
```

**Why:** Creates a separate Kubernetes namespace to keep Kong resources separate from the application namespace.

### Step 4: Disable Linkerd Injection for Kong

```powershell
kubectl annotate namespace kong linkerd.io/inject=disabled
```

**Why:** Keeps Kong outside the Week 2 Linkerd sidecar injection configuration.

### Step 5: Install Kong Using Helm

The Kong declarative configuration was saved at:

```text
kubernetes/kong/kong.yml
```

Kong was installed in DB-less mode using:

```powershell
helm upgrade --install kong kong/kong `
  --namespace kong `
  --version 3.4.1 `
  --set env.database=off `
  --set ingressController.enabled=false `
  --set replicaCount=1 `
  --set proxy.type=ClusterIP `
  --set-file dblessConfig.config=./kubernetes/kong/kong.yml
```

**Why these options were used:**

- `upgrade --install`: Installs Kong if it does not exist or upgrades it if it already exists.
- `--namespace kong`: Installs Kong in the dedicated namespace.
- `--version 3.4.1`: Uses the selected Helm chart version.
- `env.database=off`: Enables DB-less mode.
- `ingressController.enabled=false`: Disables the Ingress Controller because declarative configuration is being used directly.
- `replicaCount=1`: Runs one Kong replica to suit the local development environment.
- `proxy.type=ClusterIP`: Exposes the proxy inside the Kubernetes cluster.
- `--set-file`: Loads the declarative YAML configuration into Kong.

### Step 6: Verify Kong Deployment

```powershell
kubectl get pods -n kong
```

**Why:** Checks whether the Kong pod is running.

```powershell
kubectl get services -n kong
```

**Why:** Checks the Kubernetes services created for Kong, including its proxy service.

## 4. Kong Gateway Configuration

The declarative configuration file is:

```text
kubernetes/kong/kong.yml
```

It defines the frontend service, routing rules, API key authentication, rate limiting, and a demo consumer.

### Frontend Upstream Service

```yaml
services:
  - name: frontend-service
    url: http://frontend.microservices.svc.cluster.local:3000
```

**Why:** Directs incoming requests through Kong to the frontend Kubernetes service.

### API Key Authentication

```yaml
- name: key-auth
  config:
    key_names:
      - apikey
    hide_credentials: true
```

**Why:** Requires clients to provide an API key in the `apikey` request header.

### Rate Limiting

```yaml
- name: rate-limiting
  config:
    minute: 5
    policy: local
```

**Why:** Limits clients to five requests per minute using the local rate-limiting policy.

### Demo Consumer

```yaml
consumers:
  - username: week3-user
    keyauth_credentials:
      - key: week3-demo-key
```

**Why:** Creates a demo consumer with an API key for authentication testing.

The demo credential is for local testing only and should not be used in production.

## 5. Testing Kong Gateway

### Step 1: Forward Kong Proxy to Localhost

```powershell
kubectl port-forward -n kong svc/kong-kong-proxy 8000:80
```

**Why:** Makes the Kong proxy accessible from the local machine at `localhost:8000` for testing.

Keep this terminal open while running the tests.

### Step 2: Test API Key Authentication

**Test without an API key:**

```powershell
curl.exe -i http://localhost:8000/
```

**Expected result:** HTTP 401 Unauthorized.

**Why:** Confirms that Kong rejects requests without an API key.

**Test with a valid API key:**

```powershell
curl.exe -i -H "apikey: week3-demo-key" http://localhost:8000/health
```

**Expected result:** HTTP 200 with the frontend health response.

**Why:** Confirms that an authenticated request is forwarded to the frontend service.

### Step 3: Test Rate Limiting

```powershell
1..6 | ForEach-Object {
    Write-Host "Request $_"
    curl.exe -s -o NUL -w "HTTP Status: %{http_code}`n" `
      -H "apikey: week3-demo-key" `
      http://localhost:8000/health
}
```

**Why:** Sends six consecutive requests to check whether Kong enforces the configured five-request limit.

**Actual results:**

| Request | HTTP Status |
|---|---:|
| 1 | 200 |
| 2 | 200 |
| 3 | 200 |
| 4 | 200 |
| 5 | 200 |
| 6 | 429 |

The sixth request was rejected because the rate limit had been reached.

The local policy was used with one Kong replica.

## 6. Application Updates for CI

Both frontend and backend services were updated to support automated testing.

### Package Scripts

The following scripts were added to both `package.json` files:

```json
"scripts": {
  "start": "node src/server.js",
  "lint": "node --check src/server.js",
  "test": "node --test"
}
```

**Why:**

- `start`: Starts the application server.
- `lint`: Checks JavaScript syntax.
- `test`: Runs automated tests using Node.js's built-in test runner.

The Express applications were also exported using:

```javascript
module.exports = app;
```

**Why:** Allows the test files to import and test the Express application without starting the production server.

### Automated Test Files

The test files were created at:

```text
services/frontend/test/server.test.js
services/backend/test/server.test.js
```

The tests check:

- `/health` returns a healthy response.
- `/info` returns service information.
- Unknown routes return HTTP 404.

### Run Frontend Tests

```powershell
cd .\services\frontend
npm run lint
npm test
```

**Why:** Checks frontend JavaScript syntax and runs its automated tests.

### Run Backend Tests

```powershell
cd ..\backend
npm run lint
npm test
```

**Why:** Checks backend JavaScript syntax and runs its automated tests.

Return to the project root:

```powershell
cd ..\..
```

### Local Test Results

| Service | Syntax Check | Tests Passed |
|---|---|---:|
| Frontend | Passed | 4/4 |
| Backend | Passed | 4/4 |
| **Total** | **Passed** | **8/8** |

All eight automated tests passed successfully on the local machine.

## 7. GitHub Actions CI Pipeline

A GitHub Actions workflow was created at:

```text
.github/workflows/ci.yml
```

The workflow is configured to run when:

- Code is pushed to the `main` branch.
- A pull request targets the `main` branch.

### Pipeline Workflow

### Pipeline Trigger Behavior

| Event | Actions |
|---|---|
| Pull request to main | Lint and automated tests |
| Push to main | Lint, automated tests, Docker image build and GHCR publishing |
The pipeline performs these steps:

1. Checks out the repository.
2. Sets up Node.js 22.
3. Installs frontend dependencies using `npm ci`.
4. Runs frontend syntax checks and tests.
5. Installs backend dependencies using `npm ci`.
6. Runs backend syntax checks and tests.
7. Logs in to GitHub Container Registry.
8. Builds and publishes both Docker images.

**Why:** Automates application validation and Docker image publishing instead of requiring every step to be performed manually.

### Important Workflow Configuration

```yaml
permissions:
  contents: read
  packages: write
```

**Why:** Allows the workflow to read repository contents and publish packages to GHCR.

The workflow uses:

```yaml
password: ${{ secrets.GITHUB_TOKEN }}
```

**Why:** Uses GitHub's automatically provided token for registry authentication without storing a personal access token.

## 8. Docker Image Build and SHA Tagging

GitHub Actions is configured to build and publish two images.

**Frontend:**

```text
ghcr.io/aynarasool/frontend-service:<commit-sha>
```

**Backend:**

```text
ghcr.io/aynarasool/backend-service:<commit-sha>
```

The workflow uses:

```yaml
tags: ghcr.io/aynarasool/frontend-service:${{ github.sha }}
```

and:

```yaml
tags: ghcr.io/aynarasool/backend-service:${{ github.sha }}
```

**Why:** The Git commit SHA provides a unique tag for each image, making it easier to identify which source-code revision was used to build it.

Images are configured to publish to GHCR only when changes are pushed to `main`.

## 9. Verification and Results

### Kong Gateway

- Kong installed successfully using Helm.
- DB-less configuration loaded.
- Frontend routing tested through Kong.
- API key authentication tested.
- Requests without a key rejected.
- Rate limiting successfully tested.
- Sixth consecutive request returned HTTP 429.

### Application Testing

- Frontend syntax check passed.
- Backend syntax check passed.
- All eight automated tests passed locally.

### CI/CD Pipeline

- GitHub Actions workflow created.
- GHCR authentication configured.
- Docker build and push steps configured.
- Git SHA image tagging configured.

Verification completed: The GitHub Actions workflow executed successfully, and both frontend and backend images were published to GitHub Container Registry using commit SHA tags.

## 10. Learning Outcomes

During Week 3, I practiced:

- Installing Kong API Gateway using Helm.
- Configuring Kong in DB-less mode.
- Routing requests to Kubernetes services.
- Implementing API key authentication.
- Configuring and testing rate limiting.
- Writing automated Node.js tests.
- Creating GitHub Actions workflows.
- Building and publishing Docker images to GHCR.
- Using Git commit SHA for Docker image tagging.

---


---

# Week 4 – GitOps Continuous Deployment

## 1. Objective

The objective of Week 4 was to implement GitOps-based continuous deployment using **Argo CD and Kubernetes**.

Argo CD monitors the GitHub repository and automatically synchronizes Kubernetes resources whenever changes are pushed to the configured Git branch.

This week also connects the CI pipeline from Week 3 with the CD process. GitHub Actions builds and publishes Docker images to GitHub Container Registry (GHCR), while Argo CD deploys the image versions specified in the Helm chart.

## 2. Check the Existing Kubernetes Cluster

Before installing Argo CD, I checked that the existing Kind cluster was running.

**Check Kubernetes nodes:**

```powershell
kubectl get nodes
```

**Why:** Verified that the Kubernetes control-plane node was in the `Ready` state.

**Check existing namespaces:**

```powershell
kubectl get namespaces
```

**Why:** Checked the namespaces already being used by the microservices and Kong deployments.

## 3. Install Argo CD

Argo CD was installed in a separate Kubernetes namespace to keep its components isolated from the application workloads.

**Create the Argo CD namespace:**

```powershell
kubectl create namespace argocd
```

**Why:** Created a dedicated namespace for Argo CD components.

**Install Argo CD using its official installation manifest:**

```powershell
kubectl apply -n argocd --server-side --force-conflicts -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

**Why:**
- `kubectl apply` applies the Kubernetes resources.
- `-n argocd` specifies the Argo CD namespace.
- `--server-side` uses Kubernetes server-side apply.
- `--force-conflicts` allows the server-side apply operation to resolve field ownership conflicts.

**Verify Argo CD pods:**

```powershell
kubectl get pods -n argocd
```

**Why:** Checked that Argo CD components were successfully created and running.

All Argo CD pods, including the notifications controller, reached the `Running` state.

## 4. Access the Argo CD Dashboard

To log in to the Argo CD web interface, I retrieved the initial administrator password.

**Retrieve the encoded password:**

```powershell
$pwd64 = kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}"
```

**Why:** Read the initial administrator password stored in the Kubernetes Secret. The password is returned in Base64-encoded format.

**Decode the password:**

The initial administrator password was used for the first login. It should be changed after initial access as a security precaution. The password itself is not stored in this README.

```powershell
[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($pwd64))
```

**Why:** Converted the Base64-encoded password into readable text.

**Start port forwarding:**

```powershell
kubectl port-forward svc/argocd-server -n argocd 8081:443
```

**Why:** Forwarded local port `8081` to the Argo CD server's HTTPS port `443`, allowing access to the dashboard from the local computer.

Port `8080` was already in use, so I used `8081` instead.

I opened the following address in the browser:

```text
https://localhost:8081
```

I logged in using:
- Username: `admin`
- Password: Initial administrator password retrieved from the Kubernetes Secret.

The browser displayed a self-signed certificate warning, which was bypassed to access the local development dashboard.

## 5. Configure the Argo CD Application

I created the following directory and configuration file in the GitHub repository:

```text
kubernetes/
└── argocd/
    └── application.yaml
```

The `application.yaml` file defines which Git repository Argo CD monitors and where the application should be deployed.

**Application configuration:**

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: microservices
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/AynaRasool/microservices-containerization.git
    targetRevision: main
    path: helm/microservices
  destination:
    server: https://kubernetes.default.svc
    namespace: microservices
  syncPolicy:
    automated:
      prune: false
      selfHeal: true
    syncOptions:
      - CreateNamespace=false
```

**Important configuration details:**

| Setting | Purpose |
|---|---|
| `repoURL` | Specifies the GitHub repository monitored by Argo CD. |
| `targetRevision: main` | Monitors the main branch. |
| `path: helm/microservices` | Specifies the Helm chart directory. |
| `destination` | Deploys resources to the existing Kubernetes cluster and `microservices` namespace. |
| `automated` | Enables automatic synchronization. |
| `prune: false` | Prevents automatic deletion of resources removed from Git. |
| `selfHeal: true` | Allows Argo CD to correct live configuration drift. |
| `CreateNamespace=false` | Uses the existing namespace instead of creating another one. |

**Apply the Argo CD Application:**

```powershell
kubectl apply -f .\kubernetes\argocd\application.yaml
```

**Why:** Created the Argo CD Application resource in the cluster.

Argo CD then read the Helm chart from GitHub and synchronized the application resources.

The application reached:
- **Sync Status:** Synced
- **Health Status:** Healthy

The application manages the frontend and backend services and deployments, along with their Linkerd authorization resources.

## 6. Test GitOps Automatic Synchronization

To test automatic synchronization, I made a small change to the frontend Deployment template.

File:

```text
helm/microservices/templates/frontend-deployment.yaml
```

I added this annotation under the Deployment metadata:

```yaml
metadata:
  name: frontend
  annotations:
    gitops-test: "week4-auto-sync-test"
```

**Why:** The annotation provided a simple, visible change that could be used to verify whether Argo CD detected and applied a Git repository update.

**Commit and push the change:**

```powershell
git add .
git commit -m "Test Argo CD automatic synchronization"
git push origin main
```

Commit: `47198f6`

**Verify the annotation in the live Kubernetes Deployment:**

```powershell
kubectl get deployment frontend -n microservices -o jsonpath="{.metadata.annotations.gitops-test}"
```

**Expected and observed output:**

```text
week4-auto-sync-test
```

**Result:** Argo CD detected the GitHub change and automatically synchronized the Kubernetes Deployment.

The Argo CD dashboard showed:
- **Sync Status:** Synced
- **Health Status:** Healthy
- **Operation:** Sync OK

The exact elapsed time between the Git push and completed synchronization was not recorded.

The commands above document the original GitOps test commit. They are included for reference and do not need to be executed again.

## 7. Connect CI-Built Images with GitOps Deployment

In Week 3, GitHub Actions was configured to:
1. Run lint checks.
2. Run frontend and backend tests.
3. Build Docker images.
4. Publish the images to GitHub Container Registry (GHCR).

The CI workflow publishes images using the Git commit SHA as the image tag.

For Week 4, I updated the Helm values file so Argo CD would deploy these published images.

File:

```text
helm/microservices/values.yaml
```

**Image configuration:**

```yaml
frontend:
  replicaCount: 1
  image:
    repository: ghcr.io/aynarasool/frontend-service
    tag: "47198f6409963e474dcaec96eff9d2827876a575"
    pullPolicy: IfNotPresent
  service:
    port: 3000

backend:
  replicaCount: 1
  image:
    repository: ghcr.io/aynarasool/backend-service
    tag: "47198f6409963e474dcaec96eff9d2827876a575"
    pullPolicy: IfNotPresent
  service:
    port: 4000

```
This SHA tag identifies the image built by the Week 3 GitHub Actions workflow. The Helm values were subsequently updated to reference that image.

**Why:**
- `repository` specifies the image location in GHCR.
- `tag` specifies the exact image version built by GitHub Actions.
- `pullPolicy: IfNotPresent` means Kubernetes uses the image already cached on the node if it is available; otherwise, it pulls the image from the registry.

The frontend and backend GHCR packages were verified as public.

**Validate the rendered Helm manifests:**

```powershell
helm template microservices .\helm\microservices | Select-String "image:"
```

**Why:** Rendered the Helm chart locally and checked that the generated Kubernetes manifests contained the expected GHCR image repositories and commit SHA tags.

**Commit and push the image configuration:**

```powershell
git add .
git commit -m "Connect Argo CD deployment to GHCR images"
git push origin main
```

Commit: `133db93`

**Why:** Pushed the updated Helm values file to GitHub so Argo CD could detect the new image configuration and start the deployment update.

### CI-to-CD workflow

The deployment process uses a Git-based promotion step:

1. GitHub Actions builds and publishes frontend and backend images.
2. The image tags are updated in the Helm values file.
3. The updated values file is committed and pushed to GitHub.
4. Argo CD detects the repository change.
5. Argo CD automatically synchronizes the Helm chart.
6. Kubernetes creates updated frontend and backend pods using the specified GHCR images.

The image tag update is currently a manual Git commit. Argo CD automatically deploys the updated configuration after it is pushed.
The Git commands shown in this section document the commits made during the original implementation. They are included for reference and do not need to be repeated.

## 8. Verify the Updated Deployment

**Check application pods:**

```powershell
kubectl get pods -n microservices
```

**Why:** Verified that Kubernetes created the updated frontend and backend pods and that they became ready.

Both updated application pods reached:

```text
2/2 Running
```

The old application pods were replaced during the rolling update.

**Inspect a pod when troubleshooting:**

```powershell
kubectl describe pod <pod-name> -n microservices
```

**Why:** Displays pod details, container states, image information, and Kubernetes events. This was useful for checking image-pull and initialization progress.

**Check application logs when troubleshooting:**

```powershell
kubectl logs <pod-name> -n microservices
```

**Why:** Displays application container logs to confirm that the service started correctly.

The backend logs confirmed:

```text
Backend service running on port 4000
```

**Final Argo CD verification:**

The Argo CD dashboard showed:

- **Sync Status:** Synced
- **Health Status:** Healthy

This confirmed that the Helm configuration in Git matched the deployed application state and that the updated images were running successfully.

## 9. Argo CD Notifications

The Argo CD installation includes the notifications controller.

**Verify the Argo CD components:**

```powershell
kubectl get pods -n argocd
```

**Why:** Checked that the notifications controller and other Argo CD components were running.

The notifications controller was running successfully.

However, external notification delivery for synchronization failures was not configured or tested. A Slack webhook or SMTP service configuration and its credentials would be required to complete this part.

**Status:** Notifications controller installed; external failure notifications pending configuration.


## 10. GitOps Architecture

The following diagram illustrates the Week 3 CI pipeline connected to the Week 4 GitOps deployment process.

```mermaid
flowchart TD
    A[Developer pushes code to GitHub] --> B[GitHub Actions CI]
    B --> C[Lint and Tests]
    C --> D[Build Docker Images]
    D --> E[Publish SHA-tagged Images to GHCR]
    E --> F[Update Image Tags in Helm Values]
    F --> G[Commit and Push Helm Changes]
    G --> H[Argo CD Monitors Git Repository]
    H --> I[Automatic Synchronization]
    I --> J[Kubernetes Kind Cluster]
    J --> K[Frontend Deployment]
    J --> L[Backend Deployment]
    K --> M[Linkerd Service Mesh]
    L --> M
```

## 11. Week 4 Learning Outcomes

During Week 4, I learned:

- How to install Argo CD in a Kubernetes cluster.
- How to access the Argo CD dashboard using port forwarding.
- How to create an Argo CD Application connected to a GitHub repository.
- How to configure automated synchronization and self-healing.
- How GitOps detects Git repository changes and updates Kubernetes resources.
- How to connect GitHub Actions CI with Argo CD-based continuous deployment.
- How to deploy GHCR images through Helm values.
- How to verify application synchronization, health, pod readiness, and application logs.

## 12. Week 4 Outcome

**Completed:**
- Argo CD installed and running.
- GitHub repository connected to Argo CD.
- Automated synchronization tested successfully.
- GHCR image repositories and commit SHA tags configured in Helm.
- Updated frontend and backend images deployed successfully.
- Argo CD application reached Synced and Healthy status.

## 13. Week 5 - Observability and Monitoring

### 13.1 Overview

During Week 5, I implemented an observability and monitoring stack for the frontend and backend microservices using Prometheus, Grafana, and Alertmanager.

The monitoring environment was deployed separately using Docker Compose to avoid additional resource pressure on the existing Kind Kubernetes cluster.

Application instrumentation was added to both Node.js services to expose HTTP request metrics, request duration, and default Node.js process metrics.

### 13.2 Technologies Used

- **Prometheus:** Metrics collection, querying, and alert evaluation.
- **Grafana:** Metrics visualization and monitoring dashboards.
- **Alertmanager:** Alert grouping and management.
- **Docker Compose:** Running the monitoring environment.
- **Prometheus Node.js Client:** Application metrics instrumentation.
- **PromQL:** Querying and analyzing collected metrics.

### 13.3 Application Instrumentation

Installed the Prometheus client dependency in both services:

```powershell
cd .\services\frontend
npm install @prometheus-io/client

cd ..\backend
npm install @prometheus-io/client
```

Implemented the following metrics in frontend and backend:

- `http_requests_total` - Counts HTTP requests using method, route, status code, and service labels.
- `http_request_duration_seconds` - Measures HTTP request duration using a histogram.
- Default Node.js process metrics.

Exposed the metrics endpoint:

```text
http://localhost:3000/metrics
http://localhost:4000/metrics
```

### 13.4 Prometheus Configuration

Created the Prometheus configuration at:

`monitoring/prometheus/prometheus.yml`

Configured the following scrape jobs:

- Prometheus
- Frontend
- Backend

Frontend and backend metrics are collected through their respective `/metrics` endpoints.

Validated the Docker Compose configuration:

```powershell
docker compose config --quiet
```

Built the application images:

```powershell
docker compose build frontend backend
```

Started the monitoring environment:

```powershell
docker compose up -d
```

Checked running containers:

```powershell
docker compose ps
```

### 13.5 Prometheus Metrics Verification

Checked the active Prometheus scrape targets:

```powershell
(Invoke-RestMethod http://localhost:9090/api/v1/targets).data.activeTargets |
    Select-Object @{N="Job";E={$_.labels.job}},
                  @{N="Health";E={$_.health}},
                  @{N="Error";E={$_.lastError}},
                  @{N="URL";E={$_.scrapeUrl}} |
    Format-List
```

Verified that all three targets were UP.

Queried the HTTP request counter:

```powershell
Invoke-RestMethod "http://localhost:9090/api/v1/query?query=http_requests_total"
```

Generated application traffic to populate the metrics:

```powershell
1..20 | ForEach-Object {
    docker compose exec -T frontend node -e "fetch('http://localhost:3000/health')"
    docker compose exec -T backend node -e "fetch('http://localhost:4000/info')"
}
```

### 13.6 Grafana Dashboard

Configured Grafana with Prometheus as its default data source.

Created a provisioned dashboard named:

**Week 5 - Microservices Observability**

The dashboard contains three panels:

1. HTTP Request Rate
2. HTTP 5xx Error Rate
3. P95 Request Latency

PromQL queries used:

**HTTP Request Rate**
```promql
sum by (service) (rate(http_requests_total[2m]))
```

**HTTP 5xx Error Rate**
```promql
sum by (service) (rate(http_requests_total{status_code=~"5.."}[2m]))
```

**P95 Request Latency**
```promql
histogram_quantile(0.95, sum by (le, service) (rate(http_request_duration_seconds_bucket[5m])))
```

Grafana dashboard:

`http://localhost:3002`

### 13.7 Prometheus Alert Rules

Created three alert rules in:

`monitoring/prometheus/alert-rules.yml`

- **FrontendDown:** Detects frontend scrape target failure.
- **BackendDown:** Detects backend scrape target failure.
- **HighHTTP5xxRate:** Detects an elevated HTTP 5xx error rate.

Configured Alertmanager in:

`monitoring/alertmanager/alertmanager.yml`

Prometheus sends alerts to Alertmanager at:

`http://alertmanager:9093`

Alertmanager interface:

`http://localhost:9093`

### 13.8 Alert Testing and Recovery

Performed a deliberate frontend failure test to verify alerting.

Stopped the frontend container:

```powershell
docker compose stop frontend
```

Waited for the Prometheus evaluation period and checked alerts:

```powershell
(Invoke-RestMethod http://localhost:9090/api/v1/alerts).data.alerts |
    ForEach-Object {
        "$($_.labels.alertname) : $($_.state)"
    }
```

Verified that the `FrontendDown` alert entered the firing state and was received by Alertmanager.

Restored the frontend:

```powershell
docker compose start frontend
```

Verified that all Prometheus targets recovered:

```powershell
(Invoke-RestMethod http://localhost:9090/api/v1/targets).data.activeTargets |
    Select-Object labels, health
```

Confirmed that frontend, backend, and Prometheus targets returned to UP and the alert resolved.

### 13.9 Resource Management

Configured CPU and memory limits for the Docker Compose services to reduce resource consumption on the development machine.

The monitoring environment uses separate Docker Compose services and does not replace the existing Kubernetes deployment or Linkerd mTLS configuration.

### 13.10 Documentation and Evidence

Monitoring configuration files are maintained under the `monitoring/` directory.

- `monitoring/prometheus/prometheus.yml`
- `monitoring/prometheus/alert-rules.yml`
- `monitoring/alertmanager/alertmanager.yml`
- `monitoring/grafana/dashboards/microservices-dashboard.json`
- `monitoring/grafana/provisioning/`
- `monitoring/RUNBOOK.md`

### 13.11 Week 5 Learning Outcomes

During Week 5, I learned:

- How to instrument Node.js microservices with Prometheus metrics.
- How to expose and verify application metrics through `/metrics`.
- How to configure Prometheus scrape targets.
- How to use PromQL to calculate request rates and latency.
- How to provision Grafana data sources and dashboards.
- How to configure Prometheus alert rules.
- How Prometheus communicates with Alertmanager.
- How to deliberately trigger an availability alert and verify service recovery.
- How to use Docker Compose resource limits for lightweight monitoring environments.

### 13.12 Week 5 Outcome

**Completed:**
- Frontend and backend metrics instrumentation.
- Prometheus monitoring and target verification.
- Grafana dashboard with three monitoring panels.
- Three Prometheus alert rules.
- Alertmanager integration and alert reception.
- Frontend failure and recovery test.
- Monitoring runbook and configuration files.

## 14. Week 6 — Canary Deployment and Progressive Delivery

### 14.1 Verify Argo Rollouts Installation

Check whether the Argo Rollouts custom resource definitions are installed:

```powershell
kubectl get crd rollouts.argoproj.io analysisruns.argoproj.io
```

Check the Rollouts controller:

```powershell
kubectl get pods -n default
```

Verify controller permissions:

```powershell
kubectl auth can-i get configmaps -n default --as=system:serviceaccount:default:argo-rollouts
```

### 14.2 Configure Canary Deployment

Create the Rollouts directory:

```powershell
New-Item -ItemType Directory -Force .\kubernetes\rollouts
```

Create the canary configuration:

```text
kubernetes/rollouts/frontend-canary.yaml
```

Apply the canary configuration:

```powershell
kubectl apply -f .\kubernetes\rollouts\frontend-canary.yaml
```

Check the rollout:

```powershell
kubectl get rollout frontend-canary-demo -n microservices
```

Inspect rollout details:

```powershell
kubectl describe rollout frontend-canary-demo -n microservices
```

Check the rollout pods:

```powershell
kubectl get pods -n microservices
```

### 14.3 Configure Prometheus Analysis

Create the analysis configuration:

```text
kubernetes/rollouts/frontend-analysis.yaml
```

Apply the analysis:

```powershell
kubectl apply -f .\kubernetes\rollouts\frontend-analysis.yaml
```

Check the AnalysisRun:

```powershell
kubectl get analysisrun frontend-prometheus-check -n microservices
```

Inspect the analysis details:

```powershell
kubectl get analysisrun frontend-prometheus-check -n microservices -o yaml
```

The Prometheus query used:

```promql
up{job="frontend"}
```

The success condition:

```text
result[0] == 1
```

The successful result was verified:

```text
NAME                        STATUS       AGE
frontend-prometheus-check   Successful
```

### 14.4 Verify Canary and Application Health

Check rollout status:

```powershell
kubectl get rollout frontend-canary-demo -n microservices
```

Check application deployments:

```powershell
kubectl get deployment -n microservices
```

Check application services:

```powershell
kubectl get service -n microservices
```

Check application pods:

```powershell
kubectl get pods -n microservices
```

Check Prometheus monitoring targets through its API:

```powershell
(Invoke-RestMethod http://localhost:9090/api/v1/targets).data.activeTargets |
    Select-Object labels, health
```

### 14.5 Rollback and Recovery

The following command can be used for a manual rollback when the Argo Rollouts kubectl plugin is installed:

```powershell
kubectl argo rollouts undo frontend-canary-demo -n microservices
```

**Implementation note:** A metric-triggered automated rollback has not yet been integrated into the canary strategy. The Prometheus AnalysisRun was successfully executed independently.

### 14.6 Git and GitHub Submission

Check modified and untracked files:

```powershell
git status --short
```

Stage the Week 6 manifests:

```powershell
git add .\kubernetes\rollouts\frontend-analysis.yaml .\kubernetes\rollouts\frontend-canary.yaml
```

Check staged changes:

```powershell
git diff --cached --check
git diff --cached --stat
```

Commit the changes:

```powershell
git commit -m "feat: add canary rollout and Prometheus analysis"
```

Push to GitHub:

```powershell
git push origin main
```

Verify the latest commit:

```powershell
git log -1 --oneline
```

Verify repository status:

```powershell
git status --short
```

### 14.7 Week 6 Learning Outcomes

- Installed and verified Argo Rollouts components.
- Configured a canary Rollout resource.
- Implemented staged rollout progression using 50% and 100% steps.
- Applied a Prometheus AnalysisRun.
- Verified frontend availability through Prometheus.
- Checked rollout and application health.
- Committed and pushed Week 6 Kubernetes manifests to GitHub.

### 14.8 Current Implementation Limitations

- Actual weighted HTTP traffic splitting requires a dedicated traffic router and has not been implemented.
- Prometheus analysis has not yet been integrated into the canary strategy for automated rollback.
- Full end-to-end release verification and fresh-cluster reproducibility still require evidence.


---

---

**Internship:** 6-Week DevOps Internship Program
**Weeks Documented:** 01, 02, 03, 04, 05, and 06

**Week 5:** Application observability, Prometheus metrics, Grafana dashboards, and Alertmanager integration.

**Week 6:** Canary deployment using Argo Rollouts, progressive rollout configuration, and Prometheus-based release validation.

**Note:** Actual weighted HTTP traffic splitting, automated metric-triggered rollback, full end-to-end release verification, and fresh-cluster reproducibility remain pending.