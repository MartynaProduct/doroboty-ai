import "posthog-js/dist/posthog-recorder";
import posthog from "posthog-js/dist/module.no-external";
import type { Stage } from "@/features/prototype/model";
import { routePattern, safeAttribute, safePageUrl } from "./analytics-route";

/** Every event and property that may leave the browser. Never add names or typed text here. */
type Events = {
  person_selected: { role: "candidate" | "employer" | "operator" };
  application_started: Record<string, never>;
  project_step_viewed: Record<string, never>;
  project_step_completed: { confidential: boolean };
  application_submitted: { project_included: boolean };
  comparison_viewed: { applications: number; with_project: number };
  comparison_filter_changed: { specific_only: boolean };
  candidate_stage_changed: {
    stage: Stage;
    source: "comparison" | "detail";
    has_project: boolean;
  };
};

const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN;
const host = import.meta.env.VITE_POSTHOG_HOST;
const enabled = Boolean(token && host);
let lastPath: string | null = null;

/** Without a token (tests, CI, participant copies) nothing is initialized or sent. */
export function startAnalytics() {
  if (!enabled) return;
  posthog.init(token, {
    api_host: host,
    defaults: "2026-08-30",
    // Memory only: no cookie or localStorage, so a reload counts as a new visitor.
    persistence: "memory",
    // Clicks only. Fields and marked areas are skipped; attributes may repeat names or typed text.
    autocapture: {
      dom_event_allowlist: ["click"],
      css_selector_ignorelist: ["[data-ph-no-autocapture]", "input", "textarea", "select"],
      element_attribute_ignorelist: ["href", "aria-label", "title", "value", "alt", "src"],
      capture_copied_text: false,
    },
    rageclick: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_performance: false,
    capture_exceptions: false,
    // Recording also needs the project setting. Blocked areas are replaced with an empty box.
    disable_session_recording: false,
    enable_recording_console_log: false,
    session_recording: {
      maskAllInputs: true,
      blockSelector: "[data-replay-block]",
      maskTextSelector: "[data-replay-mask]",
      maskAttributeFn: safeAttribute,
      recordHeaders: false,
      recordBody: false,
      maskCapturedNetworkRequestFn: (request) => {
        if (request.name) request.name = safePageUrl(request.name, routePattern(lastPath ?? "/"));
        return request;
      },
    },
    disable_surveys: true,
    advanced_disable_feature_flags: true,
    before_send: (event) => {
      if (!event) return event;
      // The SDK removes hashes, which would make every view of this hash-routed app look the same.
      const route = routePattern(lastPath ?? "/");
      const { properties } = event;
      properties.$current_url = safePageUrl(window.location.href, route);
      properties.$pathname = route;
      if (properties.$session_entry_url)
        properties.$session_entry_url = safePageUrl(String(properties.$session_entry_url));
      delete properties.$prev_pageview_pathname;
      delete properties.$external_click_url;
      for (const person of [event.$set, event.$set_once, properties.$set, properties.$set_once])
        for (const key of ["$current_url", "$initial_current_url"])
          if (person?.[key]) person[key] = safePageUrl(String(person[key]));
      return event;
    },
  });
  posthog.register({ app_env: import.meta.env.MODE });
}

export function trackPage(pathname: string) {
  if (!enabled || lastPath === pathname) return;
  lastPath = pathname;
  posthog.capture("$pageview");
}

export function track<Name extends keyof Events>(name: Name, properties: Events[Name]) {
  if (enabled) posthog.capture(name, properties);
}
