# Production readiness fixes

## Intent

Prepare the EX1 prototype for a public link. The product owner approved this package on 2026-12-22 after the first production readiness audit. Nothing is published as part of this task.

## Acceptance criteria

- An unexpected render error shows a Polish error screen with reload and home actions instead of a blank page.
- A manual GitHub Pages workflow publishes a chosen commit only after the full check.
- One document covers publishing, the check after it, rollback and an outage.
- Vite is at least 7.3.8 (GHSA-p4f5-76q4-ffq7).
- The generated `docs/production-readiness.html` does not fail the formatting check.

## Design

The error screen composes the existing `prototype-section`, heading and Button recipes. Poster People has no reference for this state. The screen sits outside the store and router, so it does not depend on either.

## Verification

On 2026-12-22, on the final code: formatting, design-system kit check, lint, 30 unit tests, baseline packet check, types and production build passed. Browser journeys ran in the installed desktop Chrome through a config outside the repository, because Playwright Chromium is not provisioned here: 35 of 37 passed, including the new error-screen journey (reload, keyboard, 320px, accessibility, unchanged save). The two "same local PDF" journeys fail only on requests made by Chrome's own PDF viewer, as before this change. `./scripts/verify` was therefore not run end to end.

The error screen was inspected at 1200px and 375px. The publish workflow has not run: the fork has no Actions runs yet. No separate human review has been done.
