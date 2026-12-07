# CircleCI Docker CI/CD Pipeline

A containerized Node.js application with an automated CI/CD pipeline using **CircleCI, Docker, Docker Hub, and Trivy**. The pipeline runs automated tests, builds a production Docker image, performs container health checks, scans for vulnerabilities, publishes the image, and verifies a staging deployment.

## Project Overview

This project demonstrates how to build and automate a secure container delivery workflow.

The pipeline is designed to:

- Run automated unit tests before building the image.
- Build a multi-stage Docker image.
- Run container smoke tests and health checks.
- Scan the image for HIGH and CRITICAL vulnerabilities using Trivy.
- Enforce a security gate for CRITICAL vulnerabilities.
- Push versioned images to Docker Hub.
- Verify a staging deployment.
- Generate and store a deployment manifest as a CI artifact.

## Architecture

```text
Developer
    |
    v
GitHub Repository
    |
    v
CircleCI Pipeline
    |
    +----------------------+
    |                      |
    v                      |
Unit Tests                 |
    |                      |
    v                      |
Docker Image Build         |
    |                      |
    v                      |
Container Smoke Tests      |
    |                      |
    v                      |
Trivy Security Scan        |
    |                      |
    v                      |
Security Gate              |
    |                      |
    v                      |
Docker Hub Push            |
    |                      |
    v                      |
Staging Deployment Check   |
    |                      |
    v                      |
Deployment Manifest        |
    |                      |
    v                      |
Pipeline Result            |
```

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js 22 | Application runtime |
| JavaScript | Application development |
| Jest | Unit testing |
| Supertest | HTTP endpoint testing |
| Docker | Containerization |
| Docker Compose | Optional local multi-container orchestration |
| CircleCI | CI/CD automation |
| Docker Hub | Container image registry |
| Trivy | Container vulnerability scanning |
| Git & GitHub | Version control and source management |
| Ubuntu 24.04 | Development environment |

## Project Structure

```text
circleci-docker-pipeline/
│
├── .circleci/
│   └── config.yml
│
├── src/
│   ├── app.js
│   └── server.js
│
├── tests/
│   └── app.test.js
│
├── .dockerignore
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json
└── README.md
```

## Application Endpoints

The application exposes the following HTTP endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Returns application information |
| GET | `/health` | Returns application health status |
| GET | Other routes | Returns HTTP 404 |

Example response from `/`:

```json
{
  "name": "circleci-docker-pipeline",
  "version": "1.0.0",
  "status": "running"
}
```

Health endpoint response:

```json
{
  "status": "healthy"
}
```

The application listens on port `3000`.

## Docker Implementation

The Dockerfile uses a multi-stage build.

### Stage 1: Test

- Uses the Node.js 22 Alpine image.
- Installs dependencies using `npm ci`.
- Copies application source code and tests.
- Runs Jest unit tests.

### Stage 2: Production

- Uses a separate Node.js 22 Alpine image.
- Installs production dependencies only.
- Removes npm and npx from the final image after installation.
- Creates a non-root application user.
- Runs the application as `appuser`.
- Defines a Docker health check.

These measures help reduce the production image's attack surface.

## CI/CD Pipeline

The CircleCI configuration is located at:

```text
.circleci/config.yml
```

### Pipeline Jobs

**1. Test**

- Checks out the GitHub repository.
- Installs Node.js dependencies.
- Uses dependency caching.
- Runs automated unit tests.

**2. Build and Push**

- Builds the Docker image.
- Runs the container.
- Waits for the Docker health check.
- Tests the `/health` endpoint.
- Scans the image using Trivy.
- Enforces the configured vulnerability policy.
- Publishes the image to Docker Hub.

**3. Deploy Staging**

- Pulls the published image using its commit SHA tag.
- Starts a staging verification container.
- Waits for the container health check.
- Tests the application health endpoint.
- Generates a deployment manifest.
- Stores the manifest as a CircleCI artifact.
- Fails the job if deployment verification fails.

The workflow runs on the `main` branch.

### Security Policy

Trivy scans the Docker image for HIGH and CRITICAL vulnerabilities.

The current pipeline policy:

- CRITICAL vulnerabilities: block the pipeline.
- HIGH vulnerabilities: reported as warnings.
- Failed or invalid scan results: fail the security gate.

This is a severity-based security gate, not a guarantee that the image contains zero vulnerabilities.

## Docker Hub

The production image is published to:

**Repository:** `lovehashim/pipeline-app`

Docker images are tagged using:

- `main`
- Git commit SHA

Example:

```bash
docker pull lovehashim/pipeline-app:main
```

Pull a specific commit:

```bash
docker pull lovehashim/pipeline-app:<COMMIT_SHA>
```

## Local Setup

### Prerequisites

- Git
- Docker Engine
- Node.js 22 recommended for local development

### 1. Clone the Repository

```bash
git clone https://github.com/mubashir251-tech/circleci-docker-pipeline.git

cd circleci-docker-pipeline
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Run Unit Tests

```bash
npm test
```

### 4. Run the Application

```bash
npm start
```

Open:

```text
http://localhost:3000
```

Health endpoint:

```text
http://localhost:3000/health
```

### 5. Build Docker Image

```bash
docker build -t pipeline-app:local .
```

### 6. Run Docker Container

```bash
docker run -d \
  --name pipeline-app \
  -p 3000:3000 \
  pipeline-app:local
```

### 7. Verify Container

```bash
docker ps
```

Check application health:

```bash
curl http://localhost:3000/health
```

Inspect Docker health status:

```bash
docker inspect \
  --format '{{.State.Health.Status}}' \
  pipeline-app
```

### 8. Stop and Remove Container

```bash
docker rm -f pipeline-app
```

## CircleCI Configuration

Connect the GitHub repository to CircleCI and configure the following environment variables in the CircleCI project settings:

| Variable | Description |
|---|---|
| `DOCKER_USERNAME` | Docker Hub username |
| `DOCKER_PASSWORD` | Docker Hub access token |

**Security note:** Never hardcode Docker Hub credentials in source code, Dockerfiles, or CircleCI configuration files. Store credentials as protected environment variables.

## Staging Deployment Note

The current staging job uses CircleCI Remote Docker to pull and run the published container for deployment verification.

This validates the deployment workflow, container health, and HTTP response. It is a temporary CI environment, not a persistent staging server.

A future enhancement could deploy the same image to a dedicated EC2 staging host or Kubernetes environment.

## Key Engineering Practices Demonstrated

- Multi-stage Docker builds
- Non-root container execution
- Production-only dependency installation
- Automated unit testing
- Docker health checks
- Container smoke testing
- Vulnerability scanning with Trivy
- CI/CD workflow dependencies
- Secure handling of registry credentials
- Commit-based image tagging
- Deployment verification and artifact generation

## Future Improvements

- Add image signing and verification.
- Generate a Software Bill of Materials (SBOM).
- Introduce image provenance and supply-chain attestations.
- Add automated dependency vulnerability scanning.
- Deploy to a persistent staging environment.
- Introduce Kubernetes-based deployment.
- Add Prometheus and Grafana monitoring.
- Implement automated rollback strategies.

## Author

**Muhammad Mubashir**

Cloud Security | Linux Administration | DevOps | AIOps

- GitHub: https://github.com/mubashir251-tech
- Project Repository: https://github.com/mubashir251-tech/circleci-docker-pipeline

---

*This project was developed as a hands-on CI/CD and container security engineering lab, with a focus on practical automation, security controls, and reliable container delivery.*
