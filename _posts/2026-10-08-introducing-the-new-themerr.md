---
layout: post
title: Introducing the new Themerr
subtitle: One theme song manager for Plex and Jellyfin
cover_fit: contain
cover: https://app.lizardbyte.dev/dashboard/github/openGraphImages/Themerr_624x312.png
github_repository: LizardByte/Themerr
github_badges:
  - follow
  - stars
reading_time: true
tags:
  - announcements
  - Themerr
  - Plex
  - Jellyfin
comments: true
authors:
  - github: ReenigneArcher
thumbnail: /assets/img/banners/posts/2026-10-08-introducing-the-new-themerr.png
share_image: /assets/img/banners/posts/2026-10-08-introducing-the-new-themerr.png
---

LizardByte now maintains one unified [Themerr](https://github.com/LizardByte/Themerr)! We recently revived
Themerr-plex as a standalone application, then added Jellyfin support and renamed it Themerr. With both platforms
supported in one application, [Themerr-jellyfin](https://github.com/LizardByte/Themerr-jellyfin) has been archived.

## What is Themerr?

Themerr adds theme songs to your movies, collections, and TV shows in Plex and Jellyfin servers using
[ThemerrDB](https://app.lizardbyte.dev/ThemerrDB/), a community-maintained database of theme songs.

## What's new?

The unified application provides several benefits over the previous plugin versions:

- Manage multiple Plex and Jellyfin servers from one instance, with server discovery and OAuth login for Plex.
  Choose which libraries to process on each server.
- Add themes to collections on both platforms, including new collection support for Jellyfin.
- Match Jellyfin TV shows using TheTVDB metadata as well as TMDB.
- Get a clearer view of theme coverage in your libraries and better error reporting, with searchable logs.
- Contribute themes to ThemerrDB more easily.
- Preview theme songs directly in Themerr.

Migrate to the new Themerr today! Visit the [documentation](https://docs.lizardbyte.dev/projects/themerr/latest/)
for installation and setup instructions, or [browse the releases](https://github.com/LizardByte/Themerr/releases)
to download the application.
