# ADR 0009: Continuous Integration and Delivery

## Status

Proposed

## Context

StageGate is a Turborepo monorepo containing React and NestJS applications, shared packages, Firebase infrastructure and Docker images.

PRs 1.1 through 1.7 established the engineering foundation.

PR 1.8, unified testing infrastructure, has been deferred.

CI/CD must therefore operate using the existing test suites without introducing dependencies on deferred testing infrastructure.

## Decision

Use GitHub Actions for continuous integration, security validation and container publication.

Introduce four workflows:

- CI
- Security
- Containers
- Maintenance

Use a reusable composite action for Node.js, npm and workspace dependency installation.

## Quality Gates

Require the following aggregate checks:

- CI Gate
- Security Gate
- Container Gate

All required checks must pass before changes are merged into main.

## Dependency Management

Use npm ci with the committed root lockfile.

Use Dependabot for automated dependency update pull requests.

## Caching

Use GitHub Actions caching for npm downloads, Turborepo task outputs and Firebase emulator binaries.

Use Docker Buildx caching for container layers.

Do not cache credentials or emulator data.

## Security

Use npm audit, Gitleaks and Trivy.

Reject high and critical vulnerabilities.

Use read-only workflow permissions by default.

Grant package publication permissions only to the publication job.

## Container Publication

Build and scan production application images.

Publish the same validated images to GHCR after source and security checks pass.

Tag images using the source commit SHA.

Record immutable image digests.

Generate CycloneDX SBOMs and build provenance.

## Deployment

Create staging and production environment foundations.

Actual cloud deployment is deferred.

Future deployments must use validated image digests and short-lived OIDC credentials.

## Consequences

- Consistent repository validation
- Automated security gates
- Reproducible dependency installation
- Traceable container releases
- Increased CI runner and artifact usage
- Additional maintenance for action versions

## Deferred Work

- Unified testing infrastructure
- Playwright browser automation
- Coverage enforcement
- Affected-workspace optimization
- Cloud deployment
- Production smoke tests
- Environment-independent frontend configuration
