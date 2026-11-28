# StageGate CI/CD Guide

## Local Validation

Run the standard CI checks:

```bash
npm run ci:check
```

Run the complete existing verification suite:

```bash
npm run ci:full
```

Java 21 is required for Firebase integration tests.

Stop persistent development emulators before running the Firebase integration suite.

## Workflows

### CI

Runs formatting, linting, type checking, unit tests, integration tests, Firebase tests and application builds.

### Security

Runs dependency auditing and secret detection.

### Containers

Builds production API and web images, scans vulnerabilities, generates SBOMs and publishes validated main-branch images.

### Maintenance

Runs weekly regression validation without relying on cached Turbo task results.

## Required Checks

- CI Gate
- Security Gate
- Container Gate

## Container Registry

Images are published to GitHub Container Registry.

Image tags contain the full Git commit SHA.

Deployments must reference immutable image digests.

## Configuration

Configure STAGEGATE_PUBLIC_API_URL as a GitHub repository variable before publishing web images.

Do not store cloud credentials in CI.

## Failure Handling

Inspect the failed job and its logs.

Resolve the underlying issue rather than disabling the quality gate.

Rerun failed jobs only after identifying transient failures.

## Deferred Testing Infrastructure

PR 1.8 is intentionally deferred.

Browser E2E testing, centralized test reporting, coverage enforcement and affected-workspace optimization will be introduced later.
