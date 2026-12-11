# Competition Hub backend

Java 17/Spring Boot modular-monolith backend for a multi-organization competition and deterministic scheduling platform.

## Implemented modules

- Local authentication, real email verification, JWT access tokens, rotating refresh sessions, and logout
- Organization applications, private documents, platform review, memberships, invitations, notifications, and audit
- Sports competitions, participants, staff, venues, resources, stages, and activities
- Sports fixtures, results, knockout progression, and calculated standings
- Deterministic scheduling with resources, participants, staff, versioning, disruptions, and comparison
- Public competition catalog and detail pages, schedule/standings APIs, and verified guest applications without an account

The code is feature-first. Every feature owns its entities, repositories, services, controllers, and DTOs. REST controllers never expose JPA entities.

## Requirements

- Java 17
- Maven 3.6.3 or newer
- PostgreSQL 15 or newer
- Docker-compatible runtime for Testcontainers integration tests

## Local database

Copy `.env.example` to `.env` and replace its placeholder secrets. Direct local Maven runs
load this file automatically. Start PostgreSQL and Mailpit with:

```bash
docker compose up -d database mailpit
mvn spring-boot:run
```

The host connects to PostgreSQL on port `5433`; the Compose backend uses the internal
`database:5432` address. Generate a random base64-encoded JWT secret and set secure refresh
cookies behind HTTPS.

`DB_PASSWORD` authenticates the backend to PostgreSQL; it is unrelated to the platform
administrator's login password. PostgreSQL initialization variables only apply when its data
volume is first created. Changing `DB_PASSWORD` later requires changing the PostgreSQL role's
password to the same value rather than merely editing `.env`.

The configured database role must be allowed to install the PostgreSQL `citext` extension during the first Flyway migration. In managed production environments, a database administrator may install this extension in advance.

## Run

```bash
mvn spring-boot:run
```

Useful development URLs after startup:

- Health: `http://localhost:9090/actuator/health`
- OpenAPI JSON: `http://localhost:9090/api-docs`
- Swagger UI: `http://localhost:9090/swagger-ui.html`

The complete endpoint-by-endpoint role and behavior guide is in [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md).

Venue creation supports server-side Geoapify autocomplete when `GEOAPIFY_API_KEY` is set.
`GEOAPIFY_COUNTRY_CODE` defaults to `ma`; leave it empty to allow global suggestions. The API
key remains in the backend environment and is never included in the frontend bundle.

To create the first platform administrator automatically, set `PLATFORM_ADMIN_NAME`,
`PLATFORM_ADMIN_EMAIL`, and `PLATFORM_ADMIN_PASSWORD` before the first backend start. The
account is created enabled and email-verified with the `PLATFORM_ADMIN` role. Later starts
look up the email before requiring creation credentials and never compare or reset the stored
password from `.env`. After confirming login, remove all three bootstrap variables; normal
login and password changes use only the hash stored in the database.

## Test

```bash
mvn test
```

The application-context integration test starts PostgreSQL through Testcontainers. It is skipped when no Docker-compatible runtime is available; unit tests still run.

The frontend quality gate is:

```bash
cd frontend
npm run check
npm audit --omit=dev
```

For a backend CVE scan, obtain an NVD API key and run:

```bash
NVD_API_KEY=your-key mvn -Psecurity-scan verify
```

## Production

Run with the `prod` Spring profile and explicitly provide every production secret and storage location. Production startup fails when it detects the development JWT secret, an insecure refresh cookie, a non-HTTPS frontend origin, temporary document storage, or a development database password.

See [docs/PRODUCTION_SECURITY.md](docs/PRODUCTION_SECURITY.md) and [docs/PHASE_1_ACCEPTANCE.md](docs/PHASE_1_ACCEPTANCE.md) before deployment.

## Sports discovery

See [sports discovery setup and licensing](docs/sports-discovery.md) for the optional TheSportsDB/GNews backend feeds, environment variables, caching budgets, and photograph attribution.
