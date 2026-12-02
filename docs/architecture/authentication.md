# StageGate Authentication Architecture

## Status

Accepted for Phase 2, PR 2.2.

## Overview

StageGate uses Firebase Authentication to establish trusted external identities.

Authentication is separate from application identity resolution and authorization.

## Authentication Provider

Firebase Authentication is the currently supported authentication provider.

The AuthenticationService depends on an AuthenticationProvider abstraction.

FirebaseAuthenticationAdapter implements this abstraction using the existing Firebase Admin SDK.

## Supported Sign-In Providers

- Email and password
- Google

Anonymous, phone, custom token and enterprise authentication providers are not currently supported.

Firebase Authentication tenant identities are not currently supported.

## Token Transport

Firebase ID tokens must be supplied using the HTTP Authorization Bearer header.

Tokens must not be accepted through query parameters or request bodies.

Duplicate authorization headers are rejected.

## Token Verification

Firebase Admin SDK verifies ID token signatures, issuer, audience, expiration and revocation status.

Revocation checking is mandatory.

Production token verification must never use Firebase Auth emulator mode.

## Account Validation

The current Firebase account is retrieved after token verification.

Authentication requires:

- An existing account.
- An enabled account.
- A supported sign-in provider.
- A non-revoked authentication session.
- A verified email in both the token and account.
- Matching normalized token and account emails.

## Verified Identity

Successful verification returns an immutable VerifiedFirebaseIdentity.

The model represents a trusted external identity.

It does not establish that a StageGate application user exists or is authorized.

The model is internal and must not be serialized directly as a public API response.

## Email Normalization

Authentication reuses the Email value object introduced in PR 2.1.

Authentication and persistence must use the same email normalization policy.

## Error Handling

Firebase SDK errors are translated into stable StageGate authentication error codes.

Raw Firebase SDK error messages must not be returned to clients.

Infrastructure failures must fail closed.

## Logging

ID tokens, refresh tokens, passwords and authorization headers must never be logged.

Authentication outcome logging must use safe, structured error codes.

## Emulator Safety

Firebase Auth emulator mode is permitted only in explicitly configured local and test environments.

Production and deployed non-emulator environments must reject emulator configuration.

## Testing

Unit tests validate token extraction, account policies, error mapping and service delegation.

Integration tests use Firebase Auth emulator accounts and emulator-issued ID tokens.

Emulator tests do not replace production cryptographic verification testing.

## Out of Scope

- StageGate identity activation
- Account linking
- Application user resolution
- Global authentication guards
- Organization authorization
- Frontend authentication flows
- Session revocation endpoints
