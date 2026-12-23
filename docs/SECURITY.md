# Prototype data boundary

This static frontend has no trusted server or real authentication. Role-specific UI and local transition checks organize the scenario; anyone using the browser can inspect all stored data. Use synthetic data only.

No API keys, credentials, real CVs or private material belong in frontend source, JSON, localStorage or exports. Exports include private-in-the-UI source/recruiter notes.

Render imported text through React text nodes, validate imports with shared Zod schemas, reject unsupported versions, duplicate IDs, broken references and oversized files. Never overwrite an unreadable save automatically.

The published build sends usage events to PostHog Cloud EU. The PostHog project token is public by design and only allows sending events. Events are listed in src/lib/analytics.ts; never add typed text, names or record IDs to them. Autocapture records clicks; add `data-ph-no-autocapture` to any element that shows or collects private or visitor-typed content outside the private routes in src/lib/analytics-route.ts. Session replay needs its own marker: `data-replay-block` hides an element and `data-replay-mask` replaces its text. Popups render outside the page content, so mark them separately.
