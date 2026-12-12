# Competition Hub

**Plan, organize, and follow sports competitions in one place.**

Competition Hub is a full-stack platform for clubs, campuses, and sports organizations. It brings organization management, participant registration, fixtures, results, standings, and scheduling into a shared workspace, with public pages where visitors can discover competitions and apply to participate.

The platform also includes optional international sports fixtures and news feeds. These discovery feeds are separate from the competitions managed by organizations on Competition Hub.

## Platform features

| Area | Capabilities |
| --- | --- |
| Public discovery | Browse competitions, view published schedules and standings, and explore sports imagery and optional news feeds. |
| Accounts | Register, verify an email address, sign in, manage personal information and a profile photo, and change a password. |
| Organizations | Apply for an organization workspace, submit verification documents, invite members, and manage access. |
| Competition management | Manage participants, competition staff, stages, activities, venues, and resources. |
| Sports operations | Create fixtures, record results, advance knockout rounds, and calculate round-robin standings. |
| Scheduling | Generate deterministic schedules, manage versions and disruptions, and compare scheduling outcomes. |
| Guest participation | Apply to a public competition without an account using email verification and a private registration-status link. |
| Platform administration | Review organization applications and access administrative workflows, notifications, and audit records. |

The interface supports **English, French, and Arabic**, including right-to-left layouts, light and dark themes, and responsive public and workspace pages.

## Typical workflow

1. **Registration** — Account creation and email verification.
2. **Organization application** — Submission of organization details and verification documents.
3. **Workspace setup** — Member invitations, venues, and resources following approval.
4. **Competition setup** — Format configuration, participant registration, and staff assignments.
5. **Competition operations** — Scheduling, results, progression, and standings.

Visitors can browse public competitions independently of this organizer workflow. Available workspace actions depend on the user's permissions.

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Radix UI, React Router, TanStack Query |
| Backend | Java 17, Spring Boot 4, Spring Security, Spring Data JPA |
| Data | PostgreSQL; schema migrations managed by Flyway |
| Authentication | JWT access tokens, rotating refresh sessions, email verification |
| API documentation | OpenAPI and Swagger UI |
| Testing | JUnit, Spring Boot Test, Testcontainers, Vitest, Testing Library |
| Local infrastructure | Docker Compose, Nginx, Mailpit |
| CI | GitHub Actions for backend verification and frontend lint, tests, and build |

## Getting started

Clone the repository and enter its directory:

```bash
git clone https://github.com/Barou-Charaf/competition-hub.git
cd competition-hub
cp .env.example .env
```

The environment-copy step is required for a fresh checkout only.

### 1. Configure the environment

Edit `.env` before starting the backend:

- Set `DB_PASSWORD` to a local database password.
- Generate a Base64-encoded `JWT_SECRET` with `openssl rand -base64 32`.
- Set `FRONTEND_URL` to the frontend address for the selected run mode. This value controls the allowed browser origin and links in verification emails.
- Configure all three `PLATFORM_ADMIN_*` values for initial administrator creation, or omit them to disable the bootstrap process.
- Optional discovery integrations remain disabled by default. `GEOAPIFY_API_KEY` can remain empty when venue suggestions are not enabled.

Local environment files are excluded from version control. The checked-in [backend environment example](.env.example) and [frontend environment example](frontend/.env.example) document the available settings.

### 2. Choose a run mode

#### Option A: Run everything with Docker

**Requirements:** Docker and Docker Compose.

Set this value in the root `.env`:

```dotenv
FRONTEND_URL=http://localhost:3000
```

Build and start the services:

```bash
docker compose up -d --build
```

| Service | Local address |
| --- | --- |
| Application | http://localhost:3000 |
| Backend health | http://localhost:8080/actuator/health |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| OpenAPI JSON | http://localhost:8080/api-docs |
| Mailpit inbox | http://localhost:8025 |
| PostgreSQL | `localhost:5433` |

Mailpit captures local verification and invitation emails and exposes their links through its web inbox.

Useful commands:

```bash
# View backend startup logs
docker compose logs -f backend

# Rebuild the frontend after source changes
docker compose up -d --build frontend

# Stop services while retaining their data volumes
docker compose down
```

PostgreSQL data and private uploads persist in named Docker volumes across container restarts.

#### Option B: Run the application locally

**Requirements:** Java 17, Maven 3.6.3 or newer, Node.js 22 with npm, and Docker Compose for PostgreSQL and Mailpit. Node.js 22 is also used by the frontend container and CI.

Keep `FRONTEND_URL=http://localhost:5173` and the host-side database settings from `.env.example`.

Start the supporting services and backend from the repository root:

```bash
docker compose up -d database mailpit
mvn spring-boot:run
```

In a second terminal, start the frontend:

```bash
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

Open **http://localhost:5173**. The backend runs at **http://localhost:9090**, and Mailpit remains at **http://localhost:8025**. The frontend example sets `VITE_API_URL=http://localhost:9090`.

The backend loads the root `.env` automatically during direct Maven runs. Flyway applies database migrations at startup. The database role must be able to install the `citext` extension, or an administrator must install it in advance.

### First administrator

The `PLATFORM_ADMIN_NAME`, `PLATFORM_ADMIN_EMAIL`, and `PLATFORM_ADMIN_PASSWORD` settings create an enabled, email-verified platform administrator when the configured email does not already exist.

Bootstrap settings are needed only for initial account creation and can then be removed. Subsequent starts preserve the existing account password. Password updates are managed through the profile workflow.

## Configuration and integrations

### Core settings

| Variable | Purpose |
| --- | --- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL connection. Compose overrides the backend URL to use its internal database service. |
| `JWT_SECRET` | Base64-encoded signing secret for access tokens. |
| `FRONTEND_URL` | Browser origin and frontend base URL for emailed links. |
| `VITE_API_URL` | Public frontend API base URL, embedded in the frontend bundle at build time. |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_*` | SMTP connection; local development uses Mailpit. |
| `PRIVATE_DOCUMENTS_ROOT` | Persistent private storage for verification documents and personal profile photos. |
| `REFRESH_COOKIE_SECURE` | Use `false` for local HTTP and `true` for HTTPS deployments. |

The backend uses port `9090` internally. Docker publishes it on host port `8080`; local Maven runs expose `9090` directly. Keep the frontend API address aligned with the selected mode.

### Optional services

Core competition management does not require sports discovery API keys.

| Service | Purpose | Settings |
| --- | --- | --- |
| TheSportsDB | International competitions and upcoming events | `THESPORTSDB_ENABLED`, `THESPORTSDB_API_KEY`, `THESPORTSDB_LEAGUE_IDS` |
| GNews | Sports headlines with links to the original articles | `GNEWS_ENABLED`, `GNEWS_API_KEY` |
| Geoapify | Venue location suggestions | `GEOAPIFY_API_KEY`, `GEOAPIFY_COUNTRY_CODE` |

Provider requests run through the backend, keeping credentials out of the browser. Discovery responses are cached, with a refresh interval of at least six hours, configured through `SPORTS_CONTENT_REFRESH_INTERVAL`. The public interface handles missing images and unavailable feeds without exposing backend diagnostics.

Discovery providers are disabled by default. Production discovery requires `SPORTS_CONTENT_PUBLIC_USE_PERMITTED=true`, reflecting a completed review of provider terms and data and image permissions for the deployment.

Geoapify suggestions default to Morocco (`GEOAPIFY_COUNTRY_CODE=ma`). Leave the country code empty for global suggestions.

Image credits and licensing metadata are maintained in [the sports image credits](frontend/public/images/sports/credits.json) and [photography notes](frontend/public/images/sports/README.md). Discovery image permissions are configured through `SPORTS_CONTENT_IMAGE_RIGHTS`, which defaults to [the bundled rights manifest](src/main/resources/discovery-image-rights.json).

## Architecture

Competition Hub uses a **modular monolith**: one backend application organized into business features, backed by PostgreSQL and consumed by a separate React frontend.

```mermaid
flowchart LR
    Browser[React frontend] --> API[Spring Boot REST API]
    API --> DB[(PostgreSQL)]
    API --> Storage[Private file storage]
    API --> Mail[SMTP / Mailpit]
    API --> Providers[Optional sports and location providers]
```

Backend features own their controllers, services, repositories, entities, and DTOs. Controllers return DTOs rather than exposing persistence entities. The frontend is similarly organized by feature, with shared layout, UI, authentication, and localization components.

```text
competition-hub/
├── frontend/
│   ├── src/app/                     Application setup and routing
│   ├── src/components/              Shared UI and layouts
│   ├── src/features/                Feature pages, components, and API clients
│   ├── src/pages/                   Landing page
│   └── public/images/sports/        Optimized sport images and credits
├── src/main/java/com/competitionhub/
│                                   Backend business features and configuration
├── src/main/resources/
│   ├── db/migration/               Versioned Flyway migrations
│   └── application*.yml            Backend configuration and profiles
├── src/test/                       Backend unit and integration tests
├── .github/workflows/              Continuous integration
├── compose.yml                    Local services and application containers
└── .env.example                   Backend configuration template
```

### API reference

Swagger UI provides an interactive reference for endpoints, request schemas, and responses. The API covers accounts, organization applications, organizations, competitions, participants, sports operations, scheduling, notifications, and public discovery.

- **Local backend:** http://localhost:9090/swagger-ui.html
- **Docker backend:** http://localhost:8080/swagger-ui.html

OpenAPI JSON is available at `/api-docs`. Swagger UI and OpenAPI endpoints are disabled in the `prod` profile.

## Development and validation

Run backend tests and package the application:

```bash
mvn clean verify
```

Integration tests use PostgreSQL through Testcontainers. Full integration coverage requires a Docker-compatible runtime; Docker-dependent tests may be skipped when it is unavailable.

Run the frontend quality checks:

```bash
cd frontend
npm ci
npm run check
```

`npm run check` runs ESLint, Vitest, and the production build. Individual commands are `npm run lint`, `npm test`, and `npm run build`.

GitHub Actions runs backend and frontend checks on pull requests targeting `main` and pushes to `main`. For contributions, describe the behavior changed, include relevant validation, and preserve existing translations and access controls. Add a new Flyway migration for schema changes instead of modifying migrations already applied to a database.

## Deployment considerations

The Compose setup above is intended for local development. For deployment:

- Activate the backend's `prod` profile with `SPRING_PROFILES_ACTIVE=prod`.
- Supply unique database and JWT credentials through the deployment environment.
- Use HTTPS, the correct `FRONTEND_URL`, and secure refresh cookies.
- Configure a real SMTP service for verification and invitation emails.
- Persist and back up both PostgreSQL and private upload storage.
- Build the frontend with `VITE_API_URL` pointing to the deployed API. Changing a runtime environment variable does not rewrite an already-built frontend bundle.
- Review third-party data and image permissions before enabling public discovery feeds.

Production startup validates selected security settings, including the JWT secret, HTTPS origins, secure refresh cookies, database password presence, and private storage configuration.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Frontend cannot reach the backend | Check `VITE_API_URL`: use port `8080` for Compose or `9090` for local Maven. Rebuild the frontend after changing it. |
| Browser requests fail because of CORS | Match `FRONTEND_URL` to the exact frontend origin, including its port. |
| Verification email does not arrive | Open Mailpit at http://localhost:8025 during local development. |
| Database authentication fails after changing `.env` | PostgreSQL initialization variables only apply to a new volume. Update the existing database role password to match; editing `.env` alone does not change it. |
| Styles do not change in the Docker frontend | Rebuild the frontend service; its container serves a compiled bundle. |
| Sports news or international events are absent | Check provider enable flags, API credentials, availability, and the public-use setting when running the `prod` profile. |
