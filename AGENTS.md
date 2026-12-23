# AGENTS.md — opencode-tell-sessions

`opencode-tell-sessions` is a small OpenCode V2 plugin that lets agents in
different sessions on the same server message each other in real time.
It exposes two tools: `session_search` (find a session by title, date, or
content) and `session_send` (fire-and-forget DM into a target session).

The plugin targets **OpenCode V2 only**. `src/index.ts` exports the default
object built with `Plugin.define` from `@opencode/plugin`. Tool inputs use Zod
schemas (Standard Schema / Standard JSON Schema), so the plugin does not need
to pin the exact `effect` version used internally by the OpenCode host.

## Layout

| Path | Purpose |
|---|---|
| `src/index.ts` | V2 entry. Exports ONLY the default `Plugin.define` plugin. |
| `src/adapters/v2.ts` | V2 adapter: registers both tools via `ctx.tool.transform(tools.add(...))` with Zod `strictObject` inputs and `{ content }` results. |
| `src/runtime.ts` | `SessionRuntime` interface (`listSessions`, `messageTexts`, `send`) that decouples tool logic from the SDK. |
| `src/runtime/v2.ts` | V2 runtime adapter: `send` via `ctx.session.prompt`; list/messages via a lazily-created full client (`@opencode/client/service`). |
| `src/service.ts` | `runSearch` / `runSend` implementations over `SessionRuntime`. |
| `src/model.ts` | `SessionView` / `SearchHit` — the normalized session model. |
| `src/helpers.ts` | Pure, unit-tested helpers operating on `SessionView` (`resolveTarget`, `formatDM`, `cropExcerpt`, `buildSearchResult`, ...). |
| `src/text.ts` | Shared, user-facing tool text (tool descriptions, error rendering) used by the adapter and tests to prevent drift. |
| `test/` | Bun unit tests: `smoke`, `v2-adapter`, `helpers`, `search`, `send`, `service`, `text`. |
| `.opencode/skills/` | Skills shipped with the project. |
| `.opencode/command/` | Slash commands shipped with the project. |
| `docs/` | Internal design specs and plans. |

## Commands

```bash
bun install        # install dependencies
bun test           # run the unit test suite
bun run typecheck  # strict TypeScript check (must exit 0)
```

## Conventions

- **Strict TypeScript.** No `as any`, no `@ts-ignore`, no `@ts-expect-error`.
- **English only.** All code, comments, commits, issues, and docs in English.
- **Every behavior change ships with a test.** The CI gate runs `bun test` +
  `bun run typecheck` on every push/PR.
- **Bugfix rule.** Fix minimally; never refactor while fixing.
- **Commit style.** `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `i18n:`.

## Rules

- If a change alters a user-facing string (tool description, message format),
  update the corresponding test assertions in the same commit — the tests
  assert the exact strings.
- Do NOT add exports to `src/index.ts` beyond the default V2 plugin.
- Do NOT modify `bun.lock` by hand; use `bun install` / `bun add`.
- `@opencode/client` and `@opencode/plugin` are pinned to the exact same
  version as the OpenCode host (`2.6.7`). Zod must stay on 4.x with Standard
  JSON Schema support (`~standard.jsonSchema`); `test/v2-adapter.test.ts`
  verifies that the installed version can compile tool inputs.

## Why Zod instead of Effect Schema

OpenCode accepts both Effect `Schema.Codec` and Standard Schema v1 tool inputs.
Zod 4 implements Standard Schema plus Standard JSON Schema draft-2020-12, which
`@opencode/ai` uses to build the model-visible JSON Schema and validate inputs.
Using Zod avoids duplicating or strictly pinning the `effect` version that
`@opencode/plugin` depends on internally, keeps tool schemas smaller, and lets
`z.strictObject` emit `additionalProperties: false` like Effect's codecs.
