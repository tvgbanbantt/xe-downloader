# XE Downloader

小鹅通视频下载器（XE Downloader）的公开发行与在线更新入口。

## Distribution

- Windows x64 installer and portable packages are distributed through GitHub Releases.
- The client checks the version manifest over HTTPS.
- Update packages must be verified before installation.
- User data is stored separately from application files and must never be included in update packages.

## User data protection

Updates must preserve downloads, browser login profiles, task history, and saved courses. The updater must refuse to proceed while download, preparation, or verification tasks are active. It must stage files, back up the previous application, run a health check, and roll back on failure.

## Releases

Release assets and the signed update manifest will be published after updater implementation and package validation are complete.

## Scope

This repository is the public distribution/update channel. Do not commit personal course data, downloaded videos, browser profiles, account credentials, local state files, or private user backups.
