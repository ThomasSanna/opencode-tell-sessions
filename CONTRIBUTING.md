# Contributing to opencode-tell-sessions

Thanks for your interest in contributing! This document sets the ground rules
so that every contribution is easy to review, merge, and maintain.

## Table of Contents

- [Language Policy](#language-policy)
- [Getting Started](#getting-started)
- [Development Environment](#development-environment)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Making Changes](#making-changes)
- [Pull Request Process](#pull-request-process)
- [Publishing](#publishing)

## Language Policy

All communication in this project — issues, pull requests, comments, commit
messages — must be in **English**. This keeps the project accessible to
contributors from every timezone. The codebase, docs, and translations are
English-first; localized READMEs are translations of the English source.

If English is not your first language, don't worry — write as best you can and
say so; maintainers will help.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (the project uses `bun` as package manager, test runner,
  and typecheck driver)
- Git

### Development Setup

```bash
git clone https://github.com/ThomasSanna/opencode-tell-sessions.git
cd opencode-tell-sessions
bun install
```

### Testing Your Changes Locally

```bash
bun test            # unit tests
bun run typecheck   # TypeScript strict checks
```

## Development Environment

There is no build step: the plugin is loaded directly from TypeScript source
(`src/index.ts`). For local testing against a real OpenCode instance, add the
plugin to your `opencode.json`:

```json
{
  "plugins": ["./src/index.ts"]
}
```

## Project Structure

| Path | Purpose |
|---|---|
| `src/index.ts` | V2 plugin entry. Exports the default `Plugin.define` object only. |
| `src/adapters/v2.ts` | V2 adapter: registers both tools via `ctx.tool.transform` with Zod (Standard Schema) inputs and `{ content }` results. |
| `src/runtime/v2.ts` | V2 runtime adapter: `send` via `ctx.session.prompt`; list/messages via a lazily-created full client (`@opencode/client/service`). |
| `src/helpers.ts` | Pure helper functions (`toHit`, `formatSessionLine`, `resolveTarget`, `formatDM`, ...). Tested directly. |
| `test/` | Bun unit tests (`smoke`, `v2-adapter`, `helpers`, `search`, `send`, `service`, `text`). |
| `.opencode/` | Skills and slash commands shipped with the project. |
| `docs/` | Internal design specs and plans. |

## Development Workflow

The full GitHub workflow — branching model, automation chain, version rules,
PR lifecycle, publishing — is documented in
[docs/workflow.md](docs/workflow.md). The essentials:

1. **One concern per PR.** Keep changes small and focused.
2. **Match existing style.** The codebase is strict TypeScript: no `as any`, no
   `@ts-ignore`, no `@ts-expect-error`.
3. **Every behavior change ships with a test.** Tests are the evidence that a
   change works; the CI gate runs `bun test` and `bun run typecheck` on every
   push and pull request.
4. **Bugfix rule.** Fix minimally — never refactor while fixing.

## Making Changes

1. Create a branch: `git checkout -b feat/your-change`.
2. Make your changes.
3. Add or update tests in `test/`.
4. Run `bun test` and `bun run typecheck` until both pass.
5. Commit with a concise message that matches the repo style
   (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `i18n:`).
6. Open a pull request against `dev` using the PR template. Releases are
   cut from `main` when `dev` is promoted — see
   [docs/workflow.md](docs/workflow.md).

### Adding a Skill or Command

Skills live in `.opencode/skills/<name>/SKILL.md` and commands in
`.opencode/command/<name>.md`. Each skill needs YAML frontmatter with `name`
and `description`. Commands need a `description` and may declare an
`argument-hint`. Keep the content in English.

## Pull Request Process

Use the [PR template](.github/pull_request_template.md). Before opening the PR:

- [ ] `bun test` passes
- [ ] `bun run typecheck` passes
- [ ] The change is minimal and traced to a real need
- [ ] Commit message follows the repo style
- [ ] Docs/README updated if the user-facing behavior changed

## Publishing

Releases are automated with Release Please:

1. Every push to `main` runs the `Release Please` workflow, which opens a
   release PR (version bump in `package.json` + `CHANGELOG.md` updates).
2. Merging that PR creates a GitHub release and the `vX.Y.Z` tag.
3. The `Publish to npm` workflow (triggered by the tag, or manually via
   `workflow_dispatch` with a `tag` input) runs `npm publish`.

Publishing uses Trusted Publishing (OIDC) — no npm token is stored in the
repo or in GitHub secrets:

- `RELEASE_PLEASE_TOKEN` - a GitHub PAT (scope: `repo`). Passed to the
  Release Please workflow so the tag it creates re-triggers the publish
  workflow automatically (with the default `GITHUB_TOKEN`, the tag push
  does not fire `on: push: tags` workflows — documented GitHub limitation).
- `NPM_TOKEN` - NOT needed. Publishing is authenticated by npm's Trusted
  Publishing (OIDC): the workflow's `id-token: write` permission is exchanged
  for a short-lived npm token, and `--provenance` attaches a SLSA provenance
  statement to the published package.

To configure Trusted Publishing on npm: package settings → Trusted Publisher
→ GitHub Actions → repository `ThomasSanna/opencode-tell-sessions` → workflow
`publish.yml`.

The published package includes only the `src/` directory (see the `files`
field in `package.json`).
