# Future Google Account-Linking Policy

Status: design only. Google authentication is not implemented during the local-authentication steps.

## Data model

`User` remains the single global account keyed by a case-insensitively unique email. Its `passwordHash` is nullable so a future Google-only account does not need a fake local password.

External authentication will use `UserIdentity` with:

- `userId`
- `provider` (`LOCAL`, `GOOGLE`)
- `providerSubject`
- `createdAt`

The database will enforce uniqueness on `(provider, providerSubject)`. Google's stable OIDC `sub` claim identifies the Google account; an email address must not be used as the provider subject because it can change.

## Google callback policy

1. Validate the Google OIDC token completely: signature, issuer, audience, nonce, expiry, and authorized flow.
2. Require Google's `email_verified=true` before using the email.
3. If a `GOOGLE` identity already exists for the validated `sub`, sign in its linked user.
4. If no identity and no user exists with the normalized email, create one `User` with no password, mark the email verified, and attach the Google identity transactionally.
5. If a user already exists with that email, do not silently attach Google solely because the emails match.
6. If the existing local email is unverified, require completion of local verification or account recovery first.
7. If the existing local email is verified, require the user to authenticate to the existing account and deliberately approve a short-lived account-linking flow. Local accounts re-enter their password; accounts with another provider re-authenticate with that provider.
8. Recheck that the Google identity is still unlinked inside the final linking transaction.

## Security and lifecycle

- Linking, unlinking, and failed conflicting-link attempts are audited.
- The user receives an account-security notification after a provider is linked or removed.
- Raw Google tokens and authorization codes are never persisted in normal application tables or logs.
- Unlinking is rejected when it would leave the user with no usable authentication method.
- Account linking never creates a second `User` for an email already owned by an existing account.
- Organization memberships remain attached to `User`; authentication-provider changes cannot create, remove, or elevate tenant access.
