<div align="center">
  <img
    src="https://raw.githubusercontent.com/LizardByte/.github/refs/heads/master/branding/logos/logo.svg"
    alt="LizardByte icon"
    width="256"
  />
  <h1 align="center">LizardByte.github.io</h1>
  <h4 align="center">The LizardByte website.</h4>
</div>

<div align="center">
  <a href="https://github.com/LizardByte/LizardByte.github.io/actions/workflows/ci.yml?query=branch%3Amaster"><img src="https://img.shields.io/github/actions/workflow/status/lizardbyte/LizardByte.github.io/ci.yml.svg?branch=master&label=build&logo=github&style=for-the-badge" alt="GitHub Workflow Status (CI)"></a>
  <a href="https://codecov.io/gh/LizardByte/LizardByte.github.io"><img src="https://img.shields.io/endpoint.svg?url=https%3A%2F%2Fapp.lizardbyte.dev%2Fdashboard%2Fshields%2Fcodecov%2FLizardByte.github.io.json&style=for-the-badge&logo=codecov" alt="Codecov"></a>
  <a href="https://sonarcloud.io/project/overview?id=LizardByte_LizardByte.github.io"><img src="https://img.shields.io/sonar/quality_gate/LizardByte_LizardByte.github.io.svg?server=https%3A%2F%2Fsonarcloud.io&style=for-the-badge&logo=sonarqubecloud&label=sonarcloud" alt="SonarCloud"></a>
</div>

## About

This repo contains the source files for the [LizardByte](https://app.lizardbyte.dev) website.

The main site uses [Jackal](https://github.com/LizardByte/jackal) and is hosted on GitHub Pages. On a pull request, use
the Docker command from the Jackal check's summary or preview comment to serve the exact rendered artifact.

Use the [Jackal build instructions](https://github.com/LizardByte/jackal/blob/master/docs/build-and-preview.md)
and pass the absolute path to `_config_jackal.yml` with `--config` for a local source build.

### Project discovery

The Projects section reads public repository data from dashboard's `github/repos.json` and the
[organization registry](https://github.com/LizardByte/.github/blob/master/organizations.json).
The registry drives organization filtering and the archived-project search. Project search matches
repository names, organizations, and descriptions; each card shows its organization.

This consumer requires the multi-org dashboard catalog: banners use `dashboard_paths.banner_small`,
activity and languages use `dashboard_key`, and Read the Docs links match `dashboard_aliases`.
Transfers and renames therefore retain the existing asset URLs. Filtering reuses the rendered cards
without fetching their assets again.

Project titles and banners link to a repository's HTTP(S) `homepage`, or its GitHub page when no valid
homepage is configured. Set that field to the project's public site, including its new subdomain.
The consumer does not infer a site URL from an organization or repository name.

### CrowdIn Localization

<p align="center">
  <a href="https://translate.lizardbyte.dev" aria-label="Crowdin completion">
    <img src='https://raw.githubusercontent.com/LizardByte/i18n/refs/heads/crowdin-progress/LizardByte_graph.svg?'/>
  </a>
</p>

<p align="center">
  <a href="https://translate.lizardbyte.dev" aria-label="Crowdin contributors">
    <img src='https://raw.githubusercontent.com/LizardByte/contributors/refs/heads/dist/crowdin.606145.svg?'/>
  </a>
</p>

### Site builds and previews

The Jackal workflow serves the exact pull request build through the preview command. Read the Docs also builds
previews of the main site. Both use the same Jackal revision. Project sites use their own workflows and preserve
their configured paths. See the [Jackal workflow guide](https://github.com/LizardByte/jackal/blob/master/docs/build-and-preview.md).

## License

LizardByte LLC makes its original material available under the
LizardByte Source-Available License 1.0. See `LICENSE` for the terms.
Separate third-party notices govern the files they identify. The site's
[licenses and attributions](licenses.html) use Jackal's shared layout.
Add site-specific dependencies to [the local list](_data/licenses.yml).
Jackal supplies its own credits and library versions.
