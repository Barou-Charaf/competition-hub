# Phase 1 acceptance record

This checklist covers the identity, organization application, platform review, tenant workspace, membership, invitation, audit, and notification scope approved for Phase 1.

## Last verified

Verified locally on 2026-09-02 against the current source tree:

- Backend: 57 tests, 0 failures, 0 errors, 2 Docker-dependent skips.
- Frontend: 38 test files and 66 tests passed; ESLint and the production build passed.
- API contract: all 121 generated OpenAPI operations are represented in the endpoint guide; the guide also documents the four infrastructure routes.
- Dependency review: 0 npm production advisories and 0 OSV advisories across 122 Maven runtime coordinates.
- Live API: health and all owner workspace reads returned `200`; cross-tenant access returned `404`; owner access to platform administration returned `403`; both platform review queues returned `200` for a platform administrator.
- Live UI: the legacy invitation URL redirects to the implemented acceptance page, and public/authenticated layouts expose a skip link.

## Automated quality gates

- [x] Backend unit/controller tests pass with `mvn test` when Docker-only tests are excluded by their availability condition.
- [x] Frontend tests pass with `npm test`.
- [x] ESLint and TypeScript production build pass.
- [x] Frontend production dependencies report no known npm advisories.
- [x] Maven runtime coordinates report no known OSV advisories.
- [x] Repository scan finds no private keys, provider tokens, JWTs, frontend token persistence, or logging of raw security values.
- [ ] Run the Testcontainers application-context suite on a host with Docker before release.
- [ ] Run `NVD_API_KEY=... mvn -Psecurity-scan verify` in CI. The local scan cannot update NVD without an API key.

## Security acceptance

- [x] Access tokens remain in memory and refresh tokens remain HttpOnly cookies.
- [x] Refresh cookies are path-limited and production cookies are Secure.
- [x] JWT issuer, audience, signature, and minimum key length are validated.
- [x] CORS uses an explicit credentialed-origin allowlist.
- [x] API responses include CSP, no-referrer, permissions, frame, MIME-sniffing, and HTTPS transport policies.
- [x] Production startup rejects development secrets, HTTP origins, temporary private storage, and insecure cookies.
- [x] Private files use authenticated streaming, generated storage names, type sniffing, size limits, and attachment headers.
- [x] Tenant and platform authorization are independently enforced by the API.
- [x] Cross-tenant organization and cross-user notification checks return safe not-found responses.
- [x] Unexpected failures return a generic response while server logs retain diagnostic stack traces.

## Functional acceptance

- [x] Register, verify email, resend verification, login, refresh, and logout.
- [x] Create, edit, document, review, submit, correct, and track organization applications.
- [x] Platform review, request information, reject, approve, suspend, and reactivate.
- [x] Transactional approval creates one organization and initial owner membership.
- [x] Organization selector, profile/settings, role-aware members, invitations, and audit log.
- [x] Invitation preview, login/register continuation, exact-email acceptance, and invalid/revoked states.
- [x] Notification badge, recent menu, unread filtering, read/read-all, pagination, and safe deep links.

## Accessibility and UX acceptance

- [x] Dark and light themes with a dark default and persisted preference.
- [x] Keyboard-visible focus states, semantic labels, dialog labels, loading states, and form error messages.
- [x] Skip links are available in public and authenticated layouts.
- [x] Reduced-motion preferences disable nonessential animation.
- [x] Loading, empty, validation, forbidden, not-found, and server-error states exist for Phase 1 flows.

## Release boundary

Phase 1 is implementation-complete. A production release remains conditional on the two unchecked infrastructure-dependent gates above and deployment-specific TLS, backup/restore, SMTP, malware scanning, and frontend reverse-proxy configuration. Competition operations, schedules, teams, scoring, standings, and hackathons remain Phase 2 frontend scope.
