# CyberShield AI — Firestore Security Specification

## Data Invariants
1. Every `/users/{userId}` document is strictly private to the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). No blanket `isSignedIn()` reads or list queries are allowed on `/users`.
2. Every `/users/{userId}/scanLogs/{scanId}` record requires the parent `/users/{userId}` document to exist (Master Gate), must belong to `request.auth.uid`, and is immutable once created (`allow update: if false`).
3. All document IDs (`userId`, `scanId`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` characters.
4. All strings and arrays have explicit upper bounds; `completedChecklistIds` is capped at `<= 20` items and strictly validated against an allowlist of known checklist IDs via `.hasOnly(...)`.
5. All timestamps (`createdAt`, `updatedAt`) are strictly verified against `request.time`, and `createdAt`/`uid`/`ownerId` are immutable after creation.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/alice` with `auth == null`.
2. **Cross-User PII/Profile Read**: `GET /users/alice` authenticated as `bob`.
3. **Unverified Email Write**: `CREATE /users/alice` where `email_verified == false`.
4. **Shadow/Ghost Field Injection**: `CREATE /users/alice` including extra `"isAdmin": true` key.
5. **Identity Spoofing on Create**: `CREATE /users/alice` with `uid: "bob"` while signed in as `alice`.
6. **Immutable Field Tampering**: `UPDATE /users/alice` modifying `createdAt` or `uid`.
7. **Forged Client Timestamp**: `CREATE /users/alice` with client-backdated `createdAt` (`!= request.time`).
8. **Array Poisoning / Oversize Checklist**: `UPDATE /users/alice` with `completedChecklistIds` containing unknown IDs or `> 20` items.
9. **Score Range Poisoning**: `UPDATE /users/alice` setting `quizBestScore: 9999` or `inboxBestScore: -50`.
10. **Orphaned Subcollection Write**: `CREATE /users/alice/scanLogs/log1` when `/users/alice` does not exist.
11. **ID Poisoning**: `CREATE /users/alice/scanLogs/bad..id!@#` with invalid characters or `> 128` chars.
12. **Immutable Audit Tampering**: `UPDATE /users/alice/scanLogs/log1` trying to alter `riskLevel` or `score` after creation.
