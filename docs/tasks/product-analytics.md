# Product analytics (PostHog)

## Intent

Measure how visitors use the published EX1 prototype. Requested by the product owner on 2026-12-23.

## Acceptance criteria

- Page views and the candidate and employer steps of EX1 reach PostHog Cloud EU.
- Autocapture records button and link clicks on public pages and navigation. It skips sign-in, applying, workspace content, fields and visitor-typed text.
- Session replay (requested 2026-12-23) hides private routes, visitor-changed offers and companies, person names, fields, labels and record links. Recordings are kept for 30 days.
- No typed text, names, record IDs or cookies.
- Without a token nothing is initialized or sent, so tests and participant copies stay offline.
- The privacy page describes what is sent.

## Questions the events answer

| Question                                         | Events                                                             |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| Do started applications get sent?                | application_started → application_submitted                        |
| Do candidates describe a project or skip it?     | application_submitted by project_included                          |
| Do recruiters open the comparison and act there? | comparison_viewed → candidate_stage_changed with source comparison |

## Limits

- The product owner dropped the EX1 random split on 2026-12-23. Everyone sees the project step, so its cost in lost applications is out of scope.
- Memory-only storage: a reload counts as a new visitor, so returning visitors are not measured.
- One visitor can play both roles. Visitors use prepared personas, so results describe prototype use, not real recruitment.

## Local setup

Put VITE_POSTHOG_PROJECT_TOKEN and VITE_POSTHOG_HOST in .env.development.local (ignored by Git). Local events carry app_env = development.
