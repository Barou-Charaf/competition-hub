# Competition Hub API endpoint guide

This document describes every HTTP endpoint currently implemented by the backend. The local base URL is `http://localhost:9090`. All paths below are relative to that URL.

Interactive documentation is available at `http://localhost:9090/swagger-ui.html`, and the OpenAPI JSON is at `http://localhost:9090/api-docs`.

## Authentication and role legend

Except where a row says **Public** or **Refresh cookie**, send the access token as:

```http
Authorization: Bearer <access-token>
```

| Access label | Who is allowed |
|---|---|
| Public | No login is required. |
| Refresh cookie | No access token is required, but the secure refresh-session cookie must be present. |
| Authenticated user | Any enabled, signed-in user. |
| Application owner | The signed-in user who created that organization application. |
| Organization member | Any active `ORGANIZATION_OWNER`, `ORGANIZATION_ADMIN`, `COMPETITION_MANAGER`, or `STAFF` member of that organization. |
| Organization manager | Active `ORGANIZATION_OWNER` or `ORGANIZATION_ADMIN`. |
| Competition manager | Active `ORGANIZATION_OWNER`, `ORGANIZATION_ADMIN`, or `COMPETITION_MANAGER` in the competition's organization. |
| Participant owner | The user who registered the participant. Competition managers can also perform the indicated participant-management operations. |
| Assigned judge | A user with an active `JUDGE` staff assignment for that competition. |
| Platform admin | A user whose JWT contains the `PLATFORM_ADMIN` platform role. |

For tenant privacy, many unauthorized organization resources deliberately return `404 Not Found` instead of revealing that the resource exists.

## Authentication and current user

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/auth/register` | Public | Creates a disabled-for-login local account, hashes its password, and sends a single-use email verification link. |
| `POST /api/auth/email-verification/confirm` | Public | Consumes a valid verification token and marks the user's email as verified. |
| `POST /api/auth/email-verification/resend` | Public | Invalidates older active verification tokens and sends a new one. The response avoids exposing whether an email exists. |
| `POST /api/auth/login` | Public | Checks email/password and email verification, then returns a short-lived JWT access token and sets a rotating refresh cookie. |
| `POST /api/auth/refresh` | Refresh cookie | Rotates the refresh token and returns a new access token. Reuse detection revokes the compromised token family. |
| `POST /api/auth/logout` | Refresh cookie | Revokes the refresh session and clears the refresh cookie. |
| `GET /api/me` | Authenticated user | Returns the signed-in user's profile, verification state, and platform roles. |

## Personal notifications

| Method and path | Required access | Explanation |
|---|---|---|
| `GET /api/me/notifications` | Authenticated user | Returns the current user's notifications as a pageable list. Pass `unreadOnly=true` to return only unread records. |
| `GET /api/me/notifications/unread-count` | Authenticated user | Returns an exact unread count for the current user's notification badge. |
| `PATCH /api/me/notifications/{id}/read` | Notification owner | Marks one notification belonging to the current user as read. |
| `POST /api/me/notifications/read-all` | Authenticated user | Marks all notifications belonging to the current user as read. |

## Organization applications

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/organization-applications` | Verified authenticated user | Creates a draft application to establish a new organization. A user cannot have another editable or pending application. |
| `GET /api/me/organization-applications` | Authenticated user | Lists only organization applications created by the current user. |
| `GET /api/organization-applications/{id}` | Application owner | Returns one of the current user's applications. |
| `PATCH /api/organization-applications/{id}` | Application owner | Updates an application while it is `DRAFT` or `NEEDS_MORE_INFORMATION`. |
| `POST /api/organization-applications/{id}/submit` | Application owner | Submits an editable application for review; at least one document is required. |
| `POST /api/organization-applications/{applicationId}/documents` | Application owner | Uploads a private verification document as multipart data (`documentType` and `file`). Genuine PDF, PNG, and JPEG files up to 10 MB are accepted, with a server-enforced maximum of three documents per application. |
| `GET /api/organization-applications/{applicationId}/documents` | Application owner | Lists safe persisted metadata for the owner's verification documents; storage keys, paths, and hashes are never returned. |
| `GET /api/organization-applications/{applicationId}/documents/{documentId}/content` | Application owner | Downloads one private document belonging to the user's application. |
| `DELETE /api/organization-applications/{applicationId}/documents/{documentId}` | Application owner | Deletes a document while the application remains editable. |
| `POST /api/organization-applications/{applicationId}/logo` | Application owner | Uploads or replaces the optional private logo (`file` multipart field). PNG, JPEG, and WEBP images up to 5 MB are accepted. The logo is separate from verification documents. |
| `GET /api/organization-applications/{applicationId}/logo` | Application owner | Returns safe persisted metadata for the optional application logo. |
| `GET /api/organization-applications/{applicationId}/logo/content` | Application owner | Retrieves the private application logo for an authenticated preview. |
| `DELETE /api/organization-applications/{applicationId}/logo` | Application owner | Removes the optional logo while the application remains editable. |
| `GET /api/platform/organization-applications/{applicationId}/documents` | Platform admin | Lists safe metadata for all verification documents during review. |
| `GET /api/platform/organization-applications/{applicationId}/documents/{documentId}/content` | Platform admin | Securely downloads an application document for platform review. |
| `GET /api/platform/organization-applications/{applicationId}/logo` | Platform admin | Returns safe application-logo metadata for review. |
| `GET /api/platform/organization-applications/{applicationId}/logo/content` | Platform admin | Retrieves the private application logo for review. |

## Platform review and organization administration

| Method and path | Required access | Explanation |
|---|---|---|
| `GET /api/platform/organization-applications` | Platform admin | Lists organization applications for the review queue, with paging and status filtering supported by the controller. |
| `GET /api/platform/organization-applications/{id}` | Platform admin | Returns a complete application for review. |
| `POST /api/platform/organization-applications/{id}/request-information` | Platform admin | Moves an application to `NEEDS_MORE_INFORMATION` and records the review message. |
| `POST /api/platform/organization-applications/{id}/reject` | Platform admin | Rejects an application with a reason. |
| `POST /api/platform/organization-applications/{id}/approve` | Platform admin | Approves the application and atomically creates the organization plus its owner membership. |
| `GET /api/platform/organizations` | Platform admin | Lists organizations across the whole platform. |
| `POST /api/platform/organizations/{id}/suspend` | Platform admin | Suspends an organization and prevents normal tenant access until reactivated. |
| `POST /api/platform/organizations/{id}/reactivate` | Platform admin | Restores a suspended organization to active status. |

## Organizations, members, invitations, and audit

| Method and path | Required access | Explanation |
|---|---|---|
| `GET /api/organizations` | Authenticated user | Lists active organization memberships as workspace summaries containing the organization, the current user's membership role, backend-derived capabilities, and logo availability. A platform role alone grants nothing here. |
| `GET /api/organizations/{organizationId}` | Active organization member | Returns the membership-aware workspace summary. Inactive organizations and non-members receive the same safe not-found response. |
| `GET /api/organizations/{organizationId}/logo` | Active organization member | Returns safe metadata for the approved organization's privately stored logo. |
| `GET /api/organizations/{organizationId}/logo/content` | Active organization member | Retrieves the approved organization's logo without exposing a storage path. |
| `POST /api/organizations/{organizationId}/logo` | Organization manager | Replaces a missing or outdated organization logo with a genuine PNG, JPEG, or WEBP file up to 5 MB. |
| `PATCH /api/organizations/{organizationId}` | Organization manager | Updates organization contact and profile information. |
| `GET /api/organizations/{organizationId}/members` | Organization member | Lists memberships in the organization, including each member's display name and email for the members screen. |
| `PATCH /api/organizations/{organizationId}/members/{membershipId}` | Organization manager | Changes a member's role, subject to role hierarchy protections. Admins cannot assign owner/admin privileges; owner transfer is not exposed here. |
| `DELETE /api/organizations/{organizationId}/members/{membershipId}` | Organization manager | Marks a membership as removed, subject to role hierarchy protections. |
| `POST /api/organizations/{organizationId}/invitations` | Organization manager | Creates an expiring, hashed invitation and emails it to the requested address. Role hierarchy rules apply. |
| `GET /api/organizations/{organizationId}/invitations` | Organization manager | Lists invitations issued by the organization. |
| `DELETE /api/organizations/{organizationId}/invitations/{invitationId}` | Organization manager | Revokes a pending invitation. |
| `GET /api/invitations/{token}` | Public | Shows a safe invitation preview with a masked email address; it does not accept the invitation. |
| `POST /api/invitations/{token}/accept` | Verified authenticated invited user | Accepts the invitation only when the signed-in email matches the invited email, then creates the membership. |
| `GET /api/organizations/{organizationId}/audit-logs` | Organization manager | Returns the organization's audit trail as a pageable, newest-first list. |

## Competitions

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/organizations/{orgId}/competitions` | Competition manager | Creates a draft sport or hackathon competition and generates a unique public slug. |
| `GET /api/organizations/{orgId}/competitions` | Organization member | Lists all competitions belonging to the organization. |
| `GET /api/competitions/{id}` | Organization member | Returns a private competition view. |
| `PATCH /api/competitions/{id}` | Competition manager | Updates draft competition details. The competition type cannot be changed. |
| `POST /api/competitions/{id}/open-registration` | Competition manager | Performs the validated `DRAFT` to `REGISTRATION_OPEN` lifecycle transition. |
| `POST /api/competitions/{id}/close-registration` | Competition manager | Closes registration and prepares the competition for scheduling. |
| `POST /api/competitions/{id}/publish` | Competition manager | Makes an eligible competition publicly visible according to its configured visibility. |
| `POST /api/competitions/{id}/cancel` | Competition manager | Cancels a competition through a validated lifecycle transition. |

## Participants and team members

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/competitions/{competitionId}/participants` | Authenticated user | Registers a `TEAM` or `INDIVIDUAL` while registration is open. The registrar is automatically added as captain or competitor. |
| `GET /api/me/participants` | Authenticated user | Lists only participant registrations created by the authenticated user, newest first. |
| `GET /api/competitions/{competitionId}/participants` | Competition manager | Lists competition registrations with paging. |
| `GET /api/competitions/{competitionId}/participants/{id}` | Participant owner or competition manager | Returns one participant registration. |
| `POST /api/competitions/{competitionId}/participants/{id}/approve` | Competition manager | Approves a pending participant, making it eligible for fixtures/projects. |
| `POST /api/competitions/{competitionId}/participants/{id}/reject` | Competition manager | Rejects a pending participant and stores the reason. |
| `POST /api/competitions/{competitionId}/participants/{id}/withdraw` | Participant owner | Withdraws the owner's own participant registration. |
| `GET /api/competitions/{competitionId}/participants/{id}/members` | Participant owner or competition manager | Lists team/participant membership records. |
| `POST /api/competitions/{competitionId}/participants/{id}/members` | Participant owner or competition manager | Adds an existing platform user to a team with a validated role name. Individual participants cannot add extra members. |
| `DELETE /api/competitions/{competitionId}/participants/{id}/members/{memberId}` | Participant owner or competition manager | Marks a team member as removed. The original participant owner cannot be removed. |

## Venues and resources

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/organizations/{org}/venues` | Competition manager | Creates a venue owned by the organization. |
| `GET /api/organizations/{org}/venues` | Organization member | Lists organization venues with paging. |
| `POST /api/venues/{venue}/resources` | Competition manager | Adds a schedulable resource, such as a sport field or presentation room, to a venue. |
| `GET /api/organizations/{org}/resources` | Organization member | Lists active and inactive organization resources with paging. |
| `PATCH /api/resources/{resource}/status` | Competition manager | Changes scheduling eligibility to `ACTIVE`, `UNAVAILABLE`, or `RETIRED` and records the action in the organization audit log. |
| `POST /api/resources/{resource}/availability` | Competition manager | Adds an `AVAILABLE` or unavailable time window for a resource. |
| `GET /api/resources/{resource}/availability` | Organization member | Lists a resource's availability windows in chronological order. |
| `DELETE /api/resources/{resource}/availability/{id}` | Competition manager | Deletes a particular availability window. |

## Competition staff and structure

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/competitions/{competitionId}/staff` | Competition manager | Assigns an enabled, email-verified, active member of the competition's organization as `REFEREE`, `JUDGE`, `MENTOR`, or `MODERATOR`, subject to competition-type rules. Organization membership controls workspace permissions; this assignment separately defines the member's operational competition duty. |
| `GET /api/competitions/{competitionId}/staff` | Competition manager | Lists staff assignments with paging. |
| `DELETE /api/competitions/{competitionId}/staff/{id}` | Competition manager | Deactivates a staff assignment. |
| `POST /api/competitions/{competitionId}/staff/{id}/availability` | Competition manager | Adds an availability window used by the scheduling engine for that staff assignment. |
| `GET /api/competitions/{competitionId}/staff/{id}/availability` | Competition manager | Lists a staff assignment's availability windows chronologically. |
| `POST /api/competitions/{id}/stages` | Competition manager | Creates an ordered stage with an optional bounded time window. |
| `GET /api/competitions/{id}/stages` | Competition manager | Lists competition stages in sequence order. |
| `POST /api/competitions/{id}/activities` | Competition manager | Creates a schedulable activity with type, duration, sequence, stage, and required resource type. |
| `GET /api/competitions/{id}/activities` | Competition manager | Lists schedulable activities in sequence order. |

## Sports competitions

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/competitions/{id}/sports-config` | Competition manager | Configures a draft sports competition: sport, format, match duration, rest time, and standings points. |
| `GET /api/competitions/{id}/sports-config` | Organization member | Returns the saved sport, format, match duration, rest time, and standings-points configuration. |
| `POST /api/competitions/{id}/matches/generate` | Competition manager | After registration closes, generates match activities and fixtures for approved participants. Round robin, double round robin, and power-of-two knockout are executable formats. |
| `GET /api/competitions/{id}/matches` | Organization member | Lists fixtures and results with readable participant and winner names, including unresolved knockout positions. |
| `POST /api/matches/{id}/start` | Competition manager | Starts a match after its activity has been scheduled. |
| `POST /api/matches/{id}/finish` | Competition manager | Validates and records the score, determines the winner, and resolves dependent knockout fixtures. |
| `GET /api/competitions/{id}/standings` | Organization member | Calculates standings from finished matches using configured points and tie breakers. |

`GROUP_STAGE_AND_KNOCKOUT` is accepted as a configuration value, but fixture generation currently requires a future group-allocation/qualification configuration and returns a conflict until that data is available.

## Scheduling and disruptions

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/competitions/{c}/constraints` | Competition manager | Creates a hard or soft scheduling constraint with weight and JSON configuration. |
| `GET /api/competitions/{c}/constraints` | Competition manager | Lists configured scheduling constraints. |
| `PATCH /api/competitions/{c}/constraints/{id}` | Competition manager | Updates a constraint's configuration, weight, hardness, or enabled state. |
| `DELETE /api/competitions/{c}/constraints/{id}` | Competition manager | Deletes an optional scheduling constraint. |
| `POST /api/competitions/{c}/schedules/generate` | Competition manager | Creates a proposed schedule version. It enforces resource type/availability, participant overlap/rest, staff role/availability, and competition bounds. |
| `GET /api/competitions/{c}/schedules/current` | Organization member | Returns the current published schedule, or the approved schedule when no published one exists. Assignments include readable activity type/sequence, resource name/type, staff role, and their IDs. |
| `GET /api/competitions/{c}/schedules` | Competition manager | Lists all schedule versions with readable assignments. |
| `GET /api/schedules/{id}` | Competition manager | Returns a particular schedule version and all its assignments. |
| `POST /api/schedules/{id}/approve` | Competition manager | Approves a proposed schedule. |
| `POST /api/schedules/{id}/publish` | Competition manager | Publishes an approved schedule, supersedes the previous published version, and applies assignments to activities. |
| `POST /api/competitions/{c}/disruptions` | Competition manager | Records a resource, staff, or activity disruption with an affected time range and reason. |
| `GET /api/competitions/{c}/disruptions` | Competition manager | Lists the competition's disruption log newest first so repair decisions are visible and repeatable. |
| `POST /api/competitions/{c}/schedules/reschedule` | Competition manager | Produces a new proposed schedule that keeps unaffected assignments when feasible and repairs assignments affected by disruptions. |
| `GET /api/schedules/{oldId}/compare/{newId}` | Competition manager | Compares two versions of the same competition and reports unchanged, moved, resource-changed, and changed activity IDs. |

## Hackathons

| Method and path | Required access | Explanation |
|---|---|---|
| `POST /api/competitions/{c}/hackathon-config` | Competition manager | Configures team-size limits, submission deadline, pitch duration, judging mode, and mentor support for a draft hackathon. |
| `GET /api/competitions/{c}/hackathon-config` | Organization member, assigned judge, or approved participant owner | Returns the configured rules and results-publication state. |
| `GET /api/competitions/{c}/hackathon-access` | Authorized hackathon user | Returns manager, judge, and approved-participant-owner capabilities for the current user so the frontend exposes only permitted workflows. |
| `POST /api/competitions/{c}/projects` | Approved participant owner | Creates one draft project for the user's approved participant. |
| `GET /api/competitions/{c}/projects` | Authorized hackathon user | Managers see every project, members and judges see submitted projects, and participant owners see their own project. |
| `PATCH /api/projects/{id}` | Project participant owner | Edits a draft project. Submitted projects are immutable. |
| `POST /api/projects/{id}/submit` | Project participant owner | Submits the project before the configured deadline. |
| `PATCH /api/projects/{id}/mentor` | Competition manager | Assigns an active mentor staff member when mentoring is enabled. |
| `POST /api/competitions/{c}/evaluation-criteria` | Competition manager | Adds a weighted scoring criterion while preventing total weight from exceeding 100%. |
| `GET /api/competitions/{c}/evaluation-criteria` | Authorized hackathon user | Lists judging criteria for managers, members, judges, and approved participant owners. |
| `POST /api/projects/{id}/evaluations` | Assigned judge | Scores one criterion of a submitted project. It validates score bounds, duplicate judging, and self-evaluation conflict. |
| `GET /api/projects/{id}/evaluations` | Competition manager or assigned judge | Managers see all scores; a judge sees only their own scoring history. |
| `POST /api/competitions/{c}/hackathon-pitches/generate` | Competition manager | Creates presentation-room pitch activities for submitted projects. |
| `GET /api/competitions/{c}/hackathon-ranking` | Authorized hackathon user | Calculates the submitted-project ranking when criterion weights total exactly 100%. |
| `POST /api/competitions/{c}/hackathon-results/publish` | Competition manager | Publishes final results after every submitted project has a score for every configured criterion. |

## Public competition API

These endpoints do not require authentication, but only expose competitions configured with `PUBLIC` visibility after a manager explicitly publishes them. Schedule data additionally requires a published schedule. Guest registration uses a private, single-use token delivered by email; the token is sent in a POST body instead of an API URL.

| Method and path | Required access | Explanation |
|---|---|---|
| `GET /api/public/competitions` | Public | Lists public competitions with paging. |
| `GET /api/public/competitions/{slug}` | Public | Returns public competition details by human-readable slug. |
| `GET /api/public/competitions/{id}/schedule` | Public | Returns the published schedule and assignments. |
| `GET /api/public/competitions/{id}/standings` | Public | Returns calculated sports standings. |
| `GET /api/public/competitions/{id}/hackathon-ranking` | Public | Returns the final ranking only after a manager explicitly publishes the results. |
| `GET /api/public/competitions/{id}/registration-options` | Public | Reports whether registration is currently available and, for hackathons, the accepted team-size range and submission deadline. |
| `POST /api/public/competitions/{id}/registrations` | Public | Creates an unverified pending individual or team registration without an account and emails its private verification/status link. Duplicate guest emails, closed windows, full capacity, invalid team sizes, and bot honeypot submissions are rejected. |
| `POST /api/public/guest-registrations/verify` | Public with emailed token | Consumes the private token, verifies control of the guest email, and returns the registration's review status. |
| `POST /api/public/guest-registrations/status` | Public with emailed token | Returns the guest registration's current verification and manager-review status without exposing the token in the request URL. |

## Supporting endpoints

| Method and path | Required access | Explanation |
|---|---|---|
| `GET /actuator/health` | Public | Reports application health for local operations and deployment checks. |
| `GET /actuator/info` | Public | Returns configured application information. |
| `GET /swagger-ui.html` | Public | Opens the interactive Swagger UI. |
| `GET /api-docs` | Public | Returns the generated OpenAPI document. |

## Typical end-to-end workflow

1. A participant either registers an account and verifies it, or opens a public competition and submits a guest application without an account.
2. Submit an organization application with a verification document.
3. A platform admin approves it; the applicant becomes `ORGANIZATION_OWNER`.
4. Invite administrators, competition managers, or staff.
5. Create a competition, configure its sport or hackathon rules, and open registration.
6. Guest applicants verify the emailed link; competition managers review verified account or guest registrations, define venues/resources/staff availability, then close registration.
7. Generate sports fixtures, then generate, approve, and publish a schedule.
8. Start scheduled matches, record results, view standings/rankings, and use public endpoints for spectators.
9. If a real-world disruption occurs, record it, generate a minimally changed schedule version, compare it, approve it, and publish it.
