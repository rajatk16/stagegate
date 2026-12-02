# StageGate Identity Activation

## Status

Accepted for Phase 2, PR 2.3.

## Overview

StageGate separates external authentication from internal application identity.

Firebase Authentication manages credentials.

StageGate manages application users, account status, profiles, memberships and permissions.

## Activation Endpoint

POST /auth/activate

The endpoint requires a valid Firebase ID token provided through the Authorization Bearer header.

The endpoint does not accept client-supplied identity attributes as trusted input.

## Identity Verification

AuthenticationService verifies the Firebase ID token using the authentication infrastructure introduced in PR 2.2.

Only a VerifiedFirebaseIdentity is passed to the IdentityActivationService.

## Transactional Provisioning

IdentityActivationService delegates provisioning to the existing UsersService.

The Firestore user repository is responsible for transactional consistency and uniqueness.

Provisioning atomically creates:

- The StageGate user document.
- The Firebase UID ownership mapping.
- The normalized email ownership mapping.

No separate identity persistence implementation is introduced.

## Idempotency

Repeated activation of a consistent identity returns the existing StageGate user.

Existing profiles, account status and version information must not be overwritten.

Concurrent requests must not create duplicate users.

## Account Linking

Multiple Firebase authentication providers can resolve to the same StageGate user when Firebase preserves the existing UID.

A matching verified email alone does not authorize linking another Firebase UID.

Cross-UID account linking and account merging are outside the scope of this implementation.

## Account Status

Only active StageGate accounts may activate.

Suspended and deleted accounts must be rejected independently of Firebase account status.

Activation must not reactivate an inactive account.

## Email Changes

Email changes are not applied during activation.

A separate verified workflow must update the user and email ownership mapping transactionally.

## Identity Conflicts

Conflicting UID or email ownership mappings cause activation to fail.

Missing or corrupted identity mappings must not be automatically repaired during activation.

## Initial Profile

New users receive their initial display name and avatar from verified Firebase identity metadata.

Missing or invalid display names use the default StageGate User value.

Existing StageGate profiles are preserved.

## API Responses

Successful activation returns HTTP 200.

The created property indicates whether provisioning created a new StageGate user.

Authentication and identity errors are translated into stable public error codes.

## Logging

Authentication credentials must never be logged.

Successful activation events are emitted after the provisioning transaction completes.

Operational logs do not replace a durable audit log.

## Testing

Unit tests validate identity policies, application orchestration and HTTP error translation.

Firestore emulator integration tests validate transactional provisioning, uniqueness, idempotency and mapping integrity.

HTTP endpoint tests validate routing, authentication delegation and response status codes.

## Future Work

- Global authentication guards.
- Authenticated application user context.
- GET /auth/me.
- Frontend authentication and activation.
- User profile management.
- Account lifecycle management.
- Explicit account recovery and linking.
- Durable security audit events.
