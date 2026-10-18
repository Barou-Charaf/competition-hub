# Production security requirements

Use the `prod` Spring profile only behind HTTPS. The profile disables Swagger UI and OpenAPI publication, enables secure refresh cookies, and reduces application logging. Startup deliberately fails if development defaults remain.

## Required environment

- `SPRING_PROFILES_ACTIVE=prod`
- `DB_URL`, `DB_USERNAME`, and a unique `DB_PASSWORD`
- `JWT_SECRET`: a new Base64-encoded random value containing at least 256 bits
- `FRONTEND_URL`: the exact HTTPS frontend origin; use a comma-separated allowlist only when required
- `PRIVATE_DOCUMENTS_ROOT`: an access-restricted persistent path outside `/tmp`
- production SMTP settings with authentication and STARTTLS
- `REFRESH_COOKIE_SECURE=true` (the production profile already supplies this)

For the first deployment only, set `PLATFORM_ADMIN_NAME`, `PLATFORM_ADMIN_EMAIL`, and
`PLATFORM_ADMIN_PASSWORD` together. Startup creates the enabled, email-verified administrator
when that email is absent. Confirm that the account can sign in, then remove all three bootstrap
variables—especially the plaintext password—from the deployment environment. The existing
database account and its password hash are not removed or reset.

`DB_PASSWORD` is a separate infrastructure credential used to connect to PostgreSQL. Editing
it does not change the password of an already initialized PostgreSQL role; rotate both sides
of that credential together.

## Reverse proxy and frontend

Terminate TLS at a trusted reverse proxy, preserve forwarded headers, and redirect HTTP to HTTPS. Add these headers to the frontend static response as well as the API:

```text
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://api.example.com
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
```

Replace the API origin in `connect-src`. Test the final policy against the production bundle before rollout. Never enable wildcard credentialed CORS.

## Storage and logs

- Encrypt database and private-document storage at rest.
- Back up both PostgreSQL and private files as one consistency unit.
- Restrict document-root permissions to the application account.
- Never log authorization headers, cookies, raw refresh/invitation/verification tokens, passwords, document content, storage keys, or password hashes.
- Send structured application and audit logs to access-controlled storage with retention rules.

## Dependency monitoring

Run `npm audit --omit=dev` and `NVD_API_KEY=... mvn -Psecurity-scan verify` in CI. The Maven profile fails for CVSS 7 or greater. Keep the NVD API key in the CI secret store, never in source control.
