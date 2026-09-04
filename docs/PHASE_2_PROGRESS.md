# Phase 2 frontend progress

## Step 1 — Competition management foundation

Implemented on 2026-09-01:

- Organization-scoped competition list with loading, empty, forbidden, and error-safe states.
- Competition creation and draft editing for organization owners, administrators, and competition managers.
- Server-compatible validation for names, descriptions, dates, registration windows, capacity, type, and visibility.
- Competition detail view with status, visibility, dates, registration window, and capacity.
- Explicit registration, publication, and cancellation lifecycle actions.
- Ordered stage creation with optional time windows.
- Sport-match, hackathon-pitch, judging, and mentoring activity creation.
- Read-only competition access for ordinary organization staff without exposing management endpoints or controls.
- Responsive dark/light interface and keyboard-accessible labels and controls.

Verification:

- 21 frontend test files and 30 tests pass.
- ESLint and the TypeScript/Vite production build pass.
- Competition domain lifecycle and tenant-authorization backend tests pass.

## Step 2 — Participant and team management

Implemented on 2026-09-01:

- Team and individual registration forms with client and Spring validation feedback.
- Ownership-scoped **My registrations** page backed by `GET /api/me/participants`.
- Participant detail and status tracking for registration owners.
- Competition-manager participant roster and pending-review workflow.
- Explicit approve, reject-with-reason, and owner withdrawal actions.
- Team-member listing, add-by-existing-user ID, role validation, and removal.
- Protection against removing the original captain or competitor.
- Manager controls are derived from `MANAGE_COMPETITIONS`; participant owners receive no manager-only controls.
- Safe unavailable states prevent disclosure when the user is neither the registration owner nor a competition manager.

Verification:

- Participant API, validation, and role-specific page tests pass.
- The backend ownership-scoped query test passes.
- Full regression: 41 backend tests pass with 2 Docker-dependent skips; 24 frontend test files and 37 tests pass.
- ESLint and the TypeScript/Vite production build pass.
- Live `GET /api/me/participants` returns `200` with the expected ownership-scoped page and is published in OpenAPI.

## Step 3 — Competition staff and availability

Implemented on 2026-09-01:

- Competition-manager staff roster embedded in each competition workspace.
- Assignment by verified user ID with enabled-account and verified-email enforcement.
- Sport-compatible referee and moderator roles.
- Hackathon-compatible judge, mentor, and moderator roles.
- Duplicate active-assignment prevention and safe reactivation of removed assignments.
- Staff removal without deleting historical assignment data.
- Available and unavailable scheduling windows with chronological display.
- Client and Spring validation requiring complete, forward-moving time ranges.
- Availability changes are rejected for removed staff assignments.
- New `GET /api/competitions/{competitionId}/staff/{id}/availability` endpoint closes the previous write-only availability gap.

Verification:

- Staff API, validation, and competition-type role tests pass.
- Backend assignment, reactivation, role-compatibility, authorization, and availability-query tests pass.
- Full regression: 44 backend tests pass with 2 Docker-dependent skips; 27 frontend test files and 43 tests pass.
- ESLint and the TypeScript/Vite production build pass.
- The updated backend is running on port `9090`; OpenAPI publishes both read and write staff-availability operations.

## Step 4 — Venue and resource management

Implemented on 2026-09-01:

- Organization workspace inventory for physical venues and schedulable fields, courts, rooms, or equipment.
- Venue creation with address, city, optional coordinates, and coordinate-range validation.
- Resource creation with flexible type, optional positive whole-number capacity, and mandatory venue ownership.
- Explicit `ACTIVE`, `UNAVAILABLE`, and `RETIRED` resource states with audited status changes.
- Chronological available and unavailable resource windows with add and remove controls.
- Matching client and Spring validation requiring each availability range to end after it begins.
- Retired resources reject new availability windows at the service boundary.
- All organization members can inspect inventory and availability; only competition managers receive mutation controls.
- Responsive dark/light interface integrated into the organization workspace navigation.

Verification:

- Resource API, validation, role-specific page, status, audit, and retired-resource tests pass.
- Full regression: 48 backend tests pass with 2 Docker-dependent skips; 30 frontend test files and 50 tests pass.
- ESLint and the TypeScript/Vite production build pass.
- The updated backend is running on port `9090`; authenticated venue/resource reads return `200`, and OpenAPI publishes all 118 operations without exposing the internal range-validation helper.

## Step 5 — Sports competition operations

Implemented on 2026-09-01:

- Draft-only sports configuration for football, basketball, volleyball, handball, and tennis.
- Round-robin, double-round-robin, and power-of-two knockout formats with match duration, minimum rest, and configurable win/draw/loss points.
- Readable configuration endpoint available to every organization member.
- Fixture generation restricted to closed registration with at least two approved participants.
- Generated activities request compatible inventory types: football uses `FIELD`; court sports use `COURT`.
- Readable fixture cards grouped by round, including participant names and unresolved knockout positions.
- Schedule-aware match start controls: an activity must be scheduled before its match can begin.
- Score entry with non-negative client and Spring validation and knockout draw rejection.
- Match and activity lifecycle synchronization from scheduled through in-progress and finished.
- Winner propagation into dependent knockout fixtures.
- Automatically refreshed standings ordered by points, goal difference, goals scored, and name.
- Read-only fixtures, results, and standings for ordinary organization members; mutation controls remain competition-manager-only.
- Combined group-stage/knockout is visible as a future format but cannot be selected until group-allocation support is implemented.

Verification:

- Sports API, validation, role-specific component, readable configuration, lifecycle synchronization, and fixture-state tests pass.
- Backend regression: 52 tests pass with 2 Docker-dependent skips.
- Frontend suite contains 33 test files and 57 tests; the new sports tests and independently rerun timeout-affected legacy tests pass.
- ESLint and the TypeScript/Vite production build pass.
- The updated backend is running on port `9090`; OpenAPI publishes all 119 operations, including sports-configuration reads, fixture generation, match lifecycle operations, and readable match names.

## Step 6 — Scheduling and disruption management

Implemented on 2026-09-02:

- Role-aware scheduling workspace embedded in sports and hackathon competition details.
- Organization members can read the current approved or published schedule without receiving manager controls.
- Schedule assignments expose readable activity types/sequences, resource names/types, staff roles, and time ranges instead of raw IDs alone.
- Competition managers can generate solver-backed proposals after registration closes, inspect all versions and scores, approve a proposal, and publish an approved version.
- Executable minimum-participant-rest constraints can be added, enabled/disabled, and removed; the UI states exactly which configurable constraint the current engine consumes.
- Disruptions target exactly one scheduled resource, staff assignment, or activity and require a forward-moving time range and reason in both React and Spring validation.
- Newest-first disruption history is available through a new read endpoint and displayed beside the repair workflow.
- Repair generation preserves unaffected assignments when feasible; managers can compare the two newest schedule versions before approval and publication.
- Publishing a repaired version safely supersedes the former published schedule while the competition remains in `SCHEDULE_PUBLISHED`.
- Responsive dark/light presentation, readable tables, loading/empty/error feedback, and manager/member access boundaries are preserved.

Verification:

- Scheduling API, validation, and manager/member component tests pass.
- Backend validation and repeated-publication lifecycle tests pass.
- Full regression: 57 backend tests pass with 2 Docker-dependent skips; 38 frontend test files and 66 tests pass.
- ESLint and the TypeScript/Vite production build pass.
- The updated backend is running on port `9090`; OpenAPI publishes all 121 operations, including disruption reads and organization-logo replacement, and exposes readable schedule-assignment fields.

Maintenance refinement on 2026-09-02:

- Private uploads now default to durable `${user.home}/.competition-hub/private-documents` storage instead of temporary `/tmp` storage.
- Organization managers can replace a missing or outdated logo from Settings; the backend verifies genuine PNG, JPEG, or WEBP bytes and a 5 MB limit.
- The overview reports logo-download failures explicitly instead of leaving an unexplained image placeholder.

## Step 7 — Hackathon operations

Implemented on 2026-09-03:

- Draft-only hackathon rules for team-size bounds, submission deadline, pitch duration, judging mode, and optional mentoring.
- Approved participant owners can create and edit one project draft from their registration detail, then submit it before the deadline; submission locks future edits.
- Team-size limits are enforced by the backend when projects are created and submitted.
- Role-aware project visibility gives managers the complete review list, judges and organization members submitted projects, and participants only their own projects.
- Competition managers can build a weighted rubric, assign active mentor staff, and generate one pitch activity per submitted project.
- Assigned judges have a private scoring queue and scoring history, with duplicate criterion scores, excessive scores, self-evaluation, and post-publication changes rejected server-side.
- Rankings use weighted, normalized criterion averages and contain submitted projects only.
- Final publication requires criteria totaling 100%, at least one submitted project, and complete criterion coverage for every submitted project.
- Public hackathon rankings remain hidden until results are explicitly published.
- Responsive manager, judge, organization-member, and participant workflows are embedded in the existing competition and participant screens.

Verification:

- Hackathon API and form-schema tests pass, including team-range and judging-mode validation.
- Full regression: 59 backend tests pass with 2 Docker-dependent skips; 40 frontend test files and 71 tests pass.
- ESLint and the TypeScript/Vite production build pass.
- The updated backend is running on port `9090`; Flyway applied schema version 10 and OpenAPI publishes all 127 operations. Aggregate health is `DOWN` only because the optional local SMTP service on port `1025` is not currently running.

## Next step

Final hardening and delivery: perform end-to-end browser coverage, production configuration review, deployment documentation, and remaining accessibility/security refinements.

## Step 8 — Public discovery and guest registration

Implemented on 2026-09-03:

- A dark-first public catalog at `/competitions` lists published public competitions without requiring an account.
- Public detail pages expose competition information, registration availability, published schedules, sports standings, and published hackathon rankings where applicable.
- Participants can apply as an individual or team from `/competitions/{slug}/apply` without registering or signing in.
- Guest applications require control of a real email address: the backend stores a hashed, expiring token and managers cannot approve a guest until the emailed link has been verified.
- The emailed `/competitions/{slug}/guest-registration?token=...` page verifies the token and shows the current review status; API calls place the secret in POST bodies.
- Registration dates, public visibility, capacity, duplicate email, individual/team shape, and hackathon team-size bounds are enforced server-side.
- Competition managers can distinguish account registrations from verified and unverified guests and see the guest contact details required for review.
- Existing account-based participant registration remains available unchanged.

Verification:

- Guest entity lifecycle, hackathon team-size integration, public client, and form validation tests pass.
- Full regression: 60 backend tests pass with 2 Docker-dependent skips; 42 frontend test files and 75 tests pass.
- ESLint and the TypeScript/Vite production build pass.
- The updated backend is running on port `9090`; Flyway applied schema version 13 and OpenAPI publishes all 131 operations.
- In-app browser checks confirm anonymous catalog, detail, and guest-application routes, and confirm that public draft competitions remain hidden until explicitly published.
