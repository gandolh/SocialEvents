# Task 22: Security updates: Vite, Vitest and SQLite

**Depends on:** Step 1 waits for my-personal-skills 70 (house-style 1.9.0); the other steps don't.

**Builder:** Sonnet: pinned versions and the checks that prove them.

**Before you start:** run `brief-board guide`.

## Context

`npm audit` reports 13 findings here, all in the dev server, the test runner and the lint tools except one small one in the API. This brief takes them to zero and moves SQLite to the version the other apps use.

It comes from an audit of every dependency in the estate on 2026-12-12. A package moves for one of three reasons: a known fault, the end of its support, or a fix this repo needs. A newer version alone is not a reason.

## What reaches the running app

In the running API only `minimatch` is affected, and it never gets a pattern from a request. Vite and Vitest matter while you develop: an affected dev server can hand a local file to a page you have open.

## What changes

| Folder | `npm audit` today | After |
|---|---|---|
| root | 13 (1 critical, 1 high, 11 moderate) | 0 |

The After column was tested on a copy of each lockfile. On 2026-12-12 that lockfile also went through an install, the typecheck, the tests and a build in a container on Node 26.15.0; Task 23 has the result. No lint, no image build and no run on Node 24 yet; that is this brief's job.

| Package | Now | To | Where | Why |
|---|---|---|---|---|
| `vite` | 8.1.0 | 8.4.2 | `client/package.json` | the dev server could serve files outside its allowed folders and let another origin run script |
| `vitest` | 4.1.9 | 4.1.12 | `client/package.json`, `server/package.json` | the test mocker could read files outside the project and took mock registrations from anyone |
| `better-sqlite3` | 12.11.1 | 13.2.0 | `server/package.json` | SQLite 3.54.1, prebuilt bindings (no install script needed), a fix for a start that can hang on a DNS lookup |
| `@types/better-sqlite3` | 7.6.13 | 9.6.0 | `server/package.json` | goes with it |

These follow inside the ranges the lockfile already allows: `cross-spawn` 7.1.2, `glob` 14.0.9, `minimatch` 11.0.12, `postcss` 8.5.35, `source-map-js` 1.3.0.

## Decisions

All settled. None is open.

- **Node 26 comes next, in Task 23.** This one still runs on Node 24.
- **If one new version breaks something a small change can't fix, leave that one at its old version**, finish the rest, and say so in the outcome and in a todo. Nothing here is worth a rewrite.
- **Never `npm audit fix --force`.** What it offers here are downgrades.

## What to do

1. House-style first, as its own commit: `npm run house-style:sync -- house-style-v1.9.0`, then `eslint` 10.17.0 and `typescript-eslint` 8.75.0 in the `package.json` beside it. Fix what the newer lint finds without lowering a rule.
2. Set the versions above. Then `npm install --ignore-scripts`, and `npm update --ignore-scripts minimatch glob`, because a plain install keeps the old copies the lockfile already holds. Then `npm audit fix --ignore-scripts`.
3. Install scripts: `npm install-scripts ls`, then `npm install-scripts deny better-sqlite3`. Version 13 ships its binding, so it needs no approval; delete an old `better-sqlite3@...: true` line from `allowScripts`. Then `npm ci`, which has to pass with `strict-allow-scripts=true`.
4. Run `npm run check` at the root.

## Files you OWN

- Every `package.json` named above, and `package-lock.json`
- `vendor/house-style/`, through the sync only
- `corpus/wiki/status.md`, the pages that name a version, `corpus/log.md`

## Files you must NOT touch

- The app's source, except where a new version's types or lint force a change. Name each one in the outcome.
- The lint rules and the compiler's flags, and any `.env`

## Acceptance

- `npm audit` reports 0, and `npm ci` passes with install scripts still blocked.
- The checks of the last step all exit 0.
- Login, the calendar and All Events work in a browser against the running server.
- `bash corpus/lint.sh` is clean.
