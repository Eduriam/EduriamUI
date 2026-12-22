# Eduriam UI

A simple UI design system for Eduriam Frontend.

## Setup

Install dependencies:

```bash
yarn install
```

Run Storybook:

```bash
yarn storybook
```

## Task and releases

Install [Task](https://taskfile.dev/), Node.js 24 and Corepack.

- `task install` installs the locked workspace dependencies.
- `task run` starts Storybook.
- `task build` builds both UI packages.
- `task test` type-checks and runs the Storybook browser suite (install Chromium with `corepack yarn playwright install chromium`).
- `task lint` runs ESLint.
- `task release VERSION=v0.8.0` updates both workspace versions and publishes a GitHub release after the main CI run succeeds. The release workflow publishes the packages to GitHub Packages.

Both packages share the release version. Consumers can update their dependency lockfiles independently. A failed publishing run can be retried from GitHub Actions.
