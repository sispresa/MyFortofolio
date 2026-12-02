# Security Specification & Threat Model (Phase 0)

## 1. Data Invariants
1. **Owner-Only Mutations**: Only the verified portfolio owner (`mjesrikhirul@gmail.com`, `email_verified == true`) or an explicitly allowlisted `/admins/{uid}` record can create, update, or delete `/works/{workId}` or `/profile/main`.
2. **Draft Confidentiality**: Works with `published == false` must NEVER be readable (`get` or `list`) by unauthenticated visitors or non-admin authenticated users.
3. **Immutable Audit Fields**: `authorUid` and `createdAt` on `/works/{workId}` cannot be changed after creation, and `createdAt`/`updatedAt` must strictly equal `request.time`.
4. **Volumetric & ID Poisoning Protection**: Document IDs must match `^[a-zA-Z0-9_-]+$` (max 128 chars). Every string and array field has explicit upper bounds.
5. **Privilege Escalation Prevention**: Non-admin users cannot read or write `/admins/{adminId}` for other users, and cannot self-assign admin records.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Work Creation**: Anonymous visitor attempts `setDoc(doc(db, 'works', 'hack1'), ...)` -> DENIED (`request.auth == null`).
2. **Non-Owner Signed-In Work Creation**: Another Google user (`attacker@gmail.com`, `email_verified: true`) tries to add a work -> DENIED (`isAdmin()` false).
3. **Unverified Admin Email Spoof**: User with `email: 'mjesrikhirul@gmail.com'` and `email_verified: false` tries to write -> DENIED (`email_verified == true` check).
4. **Ghost Field / Shadow Update**: Admin or user sends `{ ...validWork, isVerified: true }` -> DENIED (`hasOnly` check).
5. **Author UID Spoofing**: User attempts to create work with `authorUid: 'someone_else_uid'` -> DENIED (`authorUid == request.auth.uid`).
6. **Client-Spoofed Timestamp**: Client sends `createdAt: new Date(0)` instead of `serverTimestamp()` -> DENIED (`createdAt == request.time`).
7. **Immutable Field Tampering**: Update attempts to mutate `createdAt` or `authorUid` -> DENIED (`incoming().createdAt == existing().createdAt`).
8. **ID Poisoning Attack**: Create document with ID containing `1500` characters or `/` / `$` -> DENIED (`isValidId` regex & size limit).
9. **1MB Payload Exhaustion**: `description` of 500,000 chars or `imageUrl` > 700,000 chars -> DENIED (`size()` bounds).
10. **Unpublished Draft Scraping**: Public visitor queries `collection(db, 'works')` without `where('published', '==', true)` -> DENIED (`allow list` requires `existing().published == true`).
11. **Self-Assigned Admin Escalation**: Non-admin authenticated user creates `/admins/<ownUid>` with `role: 'owner'` -> DENIED (`isBootstrappedAdmin()` required).
12. **Profile Deletion Attempt**: Anyone attempts `deleteDoc(doc(db, 'profile', 'main'))` -> DENIED (`allow delete: if false`).
