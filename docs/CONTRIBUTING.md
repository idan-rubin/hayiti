# Contributing

Use a branch and open a pull request. Describe the user-visible behavior and add a regression test for a bug fix. Use fictional trips in issues, pull requests and fixtures.

## Build from source

You need Node.js 26 LTS and npm. Node.js 24.12 or later on the 24.x line also works, and CI checks both. From the repository root, run these commands.

```sh
npm ci
npm run build
```

Open `dist/web/Hayiti.html` directly in your browser. The build also creates `dist/web/Hayiti.zip` for distribution and `dist/server/app.mjs` for the hosted journal.

TypeScript 7 checks the application, tests and build scripts. Type-aware ESLint uses the TypeScript 6 compiler API.

## Reading the code

| Start here | Responsibility |
| --- | --- |
| [Trip and Stop](../src/domain/core.ts) | Typed domain model, validation and evidence matching |
| [Importers](../src/domain/importers.ts) | CSV, calendar and pasted evidence, plus suggested stop order |
| [Daily route](../src/domain/daily-route.ts) | Map sequence and walking-distance calculations |
| [Sharing](../src/domain/share-format.ts) | Builds a shareable snapshot from an explicit list of allowed fields |
| [Journal UI](../src/web/journal-app.ts) | The browser application |
| [HTTP entry point](../src/server/app.ts) | Routes authenticated journal requests, MCP requests and shared views |
| [Agent tools](../src/server/tools.ts) | The MCP tools and their input schemas |
| [Object storage](../src/server/storage.ts) | Per-user records and conditional writes that prevent lost edits |
| [Tests](../test) | Domain, server and browser suites |

## Definition of done

From a checkout with dependencies installed, run the same checks as CI.

```sh
npm run check
npx --no-install playwright-core install chromium
npm run test:browser
```

- `npm run check` verifies the TypeScript source policy, type checking and ESLint, runs the domain and server tests, and builds the portable and hosted artifacts.
- `npm run test:browser` runs the portable and hosted journals in Chromium against local fixtures, with outside network requests blocked.
- Before merging, the branch must be up to date with `main`, and **Verify hayiti**, **Scan TypeScript** and **CodeQL** must pass on GitHub. [CI workflow](../.github/workflows/ci.yml) · [CodeQL workflow](../.github/workflows/codeql.yml)

## Page source

Author page structure in the typed `scripts/*-page.ts` functions. Use strict TypeScript for behavior, tests, and build tools, and plain CSS for styles. The build produces the browser documents, bundles, and portable export in `dist/`. Keep generated files out of Git.
