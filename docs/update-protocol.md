# XE Downloader Update Protocol

This document defines the intended stable-channel update contract. It is not an announcement that automatic updating is already enabled.

## Hosting

- Repository: `tvgbanbantt/xe-downloader`
- Stable manifest: `https://raw.githubusercontent.com/tvgbanbantt/xe-downloader/main/latest.json`
- Release assets: GitHub Releases

## Manifest contract

The production manifest will contain:

- `schemaVersion`: integer protocol version
- `channel`: `stable`
- `latestVersion`: semantic version of the application
- `minimumVersion`: minimum client version allowed to update
- `mandatory`: whether the update is mandatory
- `releaseNotes`: concise user-facing notes
- `assetUrl`: HTTPS URL to the Windows package
- `sha256`: lowercase SHA-256 digest of the exact package bytes
- `signature`: Ed25519 signature over the canonical manifest payload
- `publishedAt`: ISO-8601 timestamp

The client must reject malformed manifests, non-HTTPS asset URLs, invalid signatures, digest mismatches, and unsupported schema versions.

## Safe installation requirements

1. Check the live task queue. Any preparation, download, or verification work blocks update installation.
2. Download to a temporary staging directory; never overwrite the running application in place.
3. Verify the signed manifest and package SHA-256 before extraction.
4. Reject archive entries that escape the application directory or target user-data directories.
5. Back up the current application files.
6. Stop only the XE Downloader process whose command line resolves to the expected installation root.
7. Replace application files while preserving the external data root.
8. Restart and verify `GET /api/status?light=1` reports the expected version.
9. Roll back the application files if the health check fails.

## Data that must never be included in update assets

- `.xe-profile/` browser login state
- `downloads/` media files
- `.tmp/` task scratch files
- `state.json` task history
- `saved-courses.json` saved course records
- logs, credentials, tokens, and user backups

## Release process

A release is not production-ready until the installer and portable package have been built from the same application version, tested in a clean Windows profile, and verified to preserve the existing user data directory during upgrade.
