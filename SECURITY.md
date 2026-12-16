# Security Policy

## Reporting a vulnerability

Please do not publish credentials, browser profiles, course URLs, downloaded media, or personal data in a public issue. Report security concerns privately to the repository owner through GitHub's private vulnerability reporting feature when available.

## Update security requirements

- All update metadata and assets must be retrieved over HTTPS.
- The client must verify the SHA-256 digest of each downloaded package.
- A signed manifest (Ed25519) is required before production auto-update is enabled. The private signing key must never be committed to this repository or shipped to clients.
- The updater must verify package paths and reject path traversal, unexpected files, and data-directory targets.
- Updates must be staged, backed up, and health-checked before being committed.
- Never update while download, preparation, or verification work is active.
