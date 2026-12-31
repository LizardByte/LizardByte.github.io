---
layout: post
title: Introducing LizardByte's Cloudsmith repositories
subtitle: An easier way to install and update Sunshine on Linux
cover: /assets/img/banners/cloudsmith-banner.png
thumbnail: /assets/img/banners/posts/2026-09-05-introducing-lizardbyte-cloudsmith-repositories.png
share_image: /assets/img/banners/posts/2026-09-05-introducing-lizardbyte-cloudsmith-repositories.png
github_repository: LizardByte/Sunshine
github_badges:
  - follow
  - stars
reading_time: true
tags:
  - announcements
  - cloudsmith
  - linux
  - Sunshine
comments: true
authors:
  - github: ReenigneArcher

debian_repositories:
  - name: Stable
    content: |
      ```bash
      (
          . /etc/os-release
          set --
          if [ -n "${UBUNTU_CODENAME:-}" ]; then
              set -- distro=ubuntu codename="$UBUNTU_CODENAME"
          elif [ -n "${DEBIAN_CODENAME:-}" ]; then
              set -- distro=debian codename="$DEBIAN_CODENAME"
          fi
          curl -1sLf 'https://dl.cloudsmith.io/public/lizardbyte/stable/cfg/setup/bash.deb.sh' | sudo "$@" bash
      )
      ```
  - name: Beta
    content: |
      ```bash
      (
          . /etc/os-release
          set --
          if [ -n "${UBUNTU_CODENAME:-}" ]; then
              set -- distro=ubuntu codename="$UBUNTU_CODENAME"
          elif [ -n "${DEBIAN_CODENAME:-}" ]; then
              set -- distro=debian codename="$DEBIAN_CODENAME"
          fi
          curl -1sLf 'https://dl.cloudsmith.io/public/lizardbyte/beta/cfg/setup/bash.deb.sh' | sudo "$@" bash
      )
      ```

rpm_repositories:
  - name: Stable
    content: |
      ```bash
      curl -1sLf 'https://dl.cloudsmith.io/public/lizardbyte/stable/cfg/setup/bash.rpm.sh' | sudo -E bash
      ```
  - name: Beta
    content: |
      ```bash
      curl -1sLf 'https://dl.cloudsmith.io/public/lizardbyte/beta/cfg/setup/bash.rpm.sh' | sudo -E bash
      ```

rpm_installers:
  - name: Fedora
    content: |
      ```bash
      sudo dnf install Sunshine
      ```
  - name: openSUSE
    content: |
      ```bash
      sudo zypper install Sunshine
      ```
---

Installing and updating [Sunshine](https://github.com/LizardByte/Sunshine) on Linux is getting easier. LizardByte now
has two public [Cloudsmith](https://cloudsmith.io/~lizardbyte/repos/) repositories for our DEB and RPM packages:

- The [stable repository](https://cloudsmith.io/~lizardbyte/repos/stable/) contains packages for official releases and
  is the best choice for most users.
- The [beta repository](https://cloudsmith.io/~lizardbyte/repos/beta/) contains packages for prereleases, making it a
  convenient way to try upcoming changes.

We are starting with Sunshine packages. Once a repository is configured, Sunshine can be installed and updated with
the same package manager used for the rest of your system. Cloudsmith's setup script detects your supported Debian,
Ubuntu, Fedora, or openSUSE release automatically.

## Getting started with Sunshine

Choose either the stable or beta repository below. You only need to configure one of them.

### Debian and Ubuntu

The commands below use the Ubuntu or Debian base named in `/etc/os-release` when your distribution provides
`UBUNTU_CODENAME` or `DEBIAN_CODENAME`. For example, Pop!_OS 22.04 uses Ubuntu Jammy and Linux Mint 22.3 uses
Ubuntu Noble. Otherwise, Cloudsmith detects your distribution and release automatically.

If you previously configured a Linux Mint or Pop!_OS source, rerun the setup command for the same channel once
to update the APT source.

{% include tabs.html tabs=page.debian_repositories %}

After configuring the repository, install Sunshine:

```bash
sudo apt update
sudo apt install sunshine
```

### Fedora and openSUSE

{% include tabs.html tabs=page.rpm_repositories %}

After configuring the repository, install Sunshine with your distribution's package manager:

{% include tabs.html tabs=page.rpm_installers %}

Package availability depends on the distributions and releases currently supported by both Sunshine and Cloudsmith.
See the [Sunshine installation documentation][sunshine-install] for the latest details.

## GitHub release downloads are staying

Cloudsmith is an additional installation option, not a replacement for GitHub releases. If you prefer to download a
DEB or RPM directly, those packages will remain available from the
[Sunshine releases page](https://github.com/LizardByte/Sunshine/releases), along with Sunshine's other release files.

## An easier publishing option for developers

Developers who publish their own DEB or RPM packages can use the reusable
[LizardByte Cloudsmith Upload action](https://github.com/LizardByte/actions/tree/master/actions/cloudsmith_upload). It
uses Cloudsmith's official tooling, recognizes the distribution and release from common package filenames, checks
Cloudsmith's current distribution support, and can publish packages from a GitHub Actions workflow. The action is
public and reusable outside LizardByte projects too.

## Thank you, Cloudsmith

We would also like to thank Cloudsmith for including LizardByte in its
[open-source hosting program](https://docs.cloudsmith.com/resources/open-source-hosting-policy). Package repository
hosting is graciously provided by [Cloudsmith](https://cloudsmith.com), whose fully hosted, cloud-native, universal
package management service makes it possible for us to store and share packages with confidence.

We hope the new repositories make Sunshine installation and updates feel more familiar on Linux, while keeping the
manual download options that users already rely on.

[sunshine-install]: https://docs.lizardbyte.dev/projects/sunshine/latest/md_docs_2getting__started.html#linux
