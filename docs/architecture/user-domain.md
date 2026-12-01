# StageGate User Domain

## Status

Accepted for Phase 2, PR 2.1.

## Overview

StageGate maintains an application user identity independently of Firebase Authentication.

Firebase Authentication establishes external identity. StageGate maintains application user state and business entity references.

## User Identifier

Every StageGate user has an immutable UUID v4.

Firebase UIDs must not be used as primary identifiers for business entities.

## Firestore Collections

### users

Stores the application user profile and lifecycle state.

Document ID: StageGate user UUID.

### authUsers

Maps Firebase authentication identities to StageGate users.

Document ID: SHA-256 of the namespaced Firebase UID.

### userEmails

Enforces uniqueness of normalized application emails.

Document ID: SHA-256 of the namespaced normalized email.

## Identity Normalization

Email addresses are trimmed and lowercased.

Provider-specific transformations, including Gmail dot removal and plus-address removal, are prohibited.

Firebase UIDs are case-sensitive and are not normalized.

## Provisioning

User provisioning creates the user document and both identity mapping documents in one Firestore transaction.

Provisioning is idempotent for an existing consistent Firebase UID and email combination.

A matching email alone must never authorize automatic account linking.

Conflicting or malformed identity mappings fail closed.

## User Lifecycle

Supported statuses:

- ACTIVE
- SUSPENDED
- DEACTIVATED
- DELETED

DELETED is terminal.

Lifecycle authorization, retention and physical deletion are outside the scope of PR 2.1.

## Concurrency

User provisioning uses Firestore transactions.

User updates use optimistic concurrency control through a monotonically increasing version field.

Stale updates must be rejected.

## Security

User persistence collections are backend-only.

Frontend clients must not read or write these collections directly.

Authentication identity verification must occur before invoking user provisioning.

Raw identity data and credentials must not be written to application logs.

## Persistence Integrity

Identity mappings must always reference existing users.

The email mapping must correspond to the normalized email stored on the referenced user.

Persistence corruption must be reported rather than silently repaired.

## Testing

Unit tests validate user domain behaviour.

Firestore emulator integration tests validate persistence, idempotency, uniqueness and concurrency guarantees.
