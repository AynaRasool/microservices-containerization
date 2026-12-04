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
├── services/
│   ├── frontend/
│   │   ├── src/
│   │   ├── test/
│   │   │   └── server.test.js
│   │   └── ...
│   │
│   └── backend/
│       ├── src/
│       ├── test/
│       │   └── server.test.js
│       └── ...
│
├── helm/
│   └── microservices/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
│
├── kubernetes/
│   ├── kind-config.yaml
│   ├── security/
│   │   └── mtls-policy.yaml
│   └── kong/
│       └── kong.yml
│
└── README.md
```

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

**Pending verification:** The GitHub Actions workflow run and published GHCR images must be checked after the changes are committed and pushed to GitHub.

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

**Internship:** 6-Week DevOps Internship Program
**Weeks Completed:** 01, 02, and 03
**Week 3:** Completed successfully. Kong Gateway, API key authentication, rate limiting, automated testing, GitHub Actions CI pipeline, and GHCR image publishing were implemented.