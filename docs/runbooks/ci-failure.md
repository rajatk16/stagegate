# CI Failure Runbook

## Purpose

Provide a consistent process for diagnosing StageGate CI/CD failures.

## Initial Investigation

1. Identify the failed workflow.
2. Identify the failed job.
3. Inspect the first meaningful error.
4. Determine whether the failure is deterministic.
5. Reproduce locally where possible.

## Dependency Installation Failure

Run:

```bash
npm ci
```

Verify Node.js, npm and the committed lockfile.

Do not manually edit package-lock.json.

## Static Analysis Failure

Run:

```bash
npm run ci:static
```

Resolve formatting, linting and type errors.

## Firebase Failure

Verify Java 21 and emulator availability.

Confirm the test project is demo-stagegate-test.

Inspect uploaded emulator logs.

Never supply production credentials to fix an emulator test.

## Security Failure

Investigate the reported dependency, secret or container vulnerability.

Rotate exposed credentials immediately.

Do not bypass security gates without a documented and approved exception.

## Container Build Failure

Reproduce using the corresponding production Dockerfile.

Verify workspace manifests, build arguments and Docker build context.

## Registry Publication Failure

Verify package access, workflow permissions and GHCR authentication.

Confirm the expected image digest.

A published image without required attestations must not be deployed.

## Recovery

After correcting the issue, rerun the workflow or submit a new pull request.

Verify all required quality gates pass.
