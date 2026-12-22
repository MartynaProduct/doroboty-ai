# Project step and project comparison (EX1, clickable stage)

## Intent

Let a recruiter without technical background see, before inviting anyone, what a candidate did alone and whether it worked. The product owner approved the table variant and supplied the question texts on 2026-12-22.

## Acceptance criteria

- The application form has the steps CV → Mój projekt → Wyślij. The project step has three answers, a client-data checkbox that changes hints and an always visible skip-and-send action.
- The employer gets a Porównaj projekty view: candidates in columns, answers in rows, labels, a concrete-only filter, a small grey Match Score, invite and reject.
- The existing candidate list keeps its content, because it is the comparison baseline in the test.
- Existing saves and imports stay valid. Applications sent before this step are distinguishable from skipped ones.
- Not built: automatic labels, ranking, AI questions, random assignment, event logging.

## Decisions

- Consent moved to the first step, so skipping can send immediately. Sending from the last step follows a preview of the project.
- The invite action records review and invitation together; the detail page keeps its separate stages.
- Eight fictional candidates belong to Staff AI Engineer (Northstar Health). An existing browser save must be reset in settings to show them.

## Verification

On 2026-12-22, on the final code: formatting, design-system kit check, lint, types, 30 unit tests, baseline packet check and production build passed. Browser journeys ran in the installed desktop Chrome through a temporary config outside the repository, because Playwright Chromium is not provisioned here, so ./scripts/verify itself was not run end to end. 34 of 36 journeys passed. The two "same local PDF" journeys fail only on chrome-extension requests made by the desktop Chrome PDF viewer, and fail the same way on unchanged main.

Desktop and 375px layouts were inspected in the browser. No separate human or independent review has been done yet.
