const recordRoutes: [RegExp, string][] = [
  [/^\/oferty\/[^/]+$/, "/oferty/:slug"],
  [/^\/firmy\/[^/]+$/, "/firmy/:slug"],
  [/^\/aplikuj\/[^/]+$/, "/aplikuj/:slug"],
  [/^\/app\/aplikacje\/[^/]+$/, "/app/aplikacje/:id"],
  [/^\/app\/aplikacje\/[^/]+\/wyslano$/, "/app/aplikacje/:id/wyslano"],
  [/^\/app\/oferty\/[^/]+$/, "/app/oferty/:id"],
  [/^\/app\/kandydaci\/(?!porownaj$)[^/]+$/, "/app/kandydaci/:id"],
];
const staticRoutes = new Set([
  "/",
  "/oferty",
  "/metodologia",
  "/polityka-prywatnosci",
  "/auth/sign-in",
  "/app",
  "/app/onboarding",
  "/app/profil",
  "/app/profil/podglad",
  "/app/zapisane",
  "/app/aplikacje",
  "/app/oferty",
  "/app/organizacja",
  "/app/kandydaci",
  "/app/kandydaci/porownaj",
  "/app/case",
  "/app/settings",
]);

/** Slugs can come from text typed by a visitor, so analytics only ever sees the route pattern. */
export function routePattern(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (staticRoutes.has(path)) return path;
  return recordRoutes.find(([pattern]) => pattern.test(path))?.[1] ?? "/unknown";
}

/** Sign-in, applying and the workspace show or collect personal content: no automatic click capture. */
export function isPrivateRoute(pathname: string) {
  return /^\/(app|aplikuj|auth)(\/|$)/.test(pathname);
}

const personalAttributes = new Set(["aria-label", "title", "alt", "value", "placeholder"]);

/** Recordings keep attributes as well as text: hide labels and turn in-app links into patterns. */
export function safeAttribute(name: string, value: string) {
  if (personalAttributes.has(name)) return "***";
  if (name === "href" && value.includes("#/"))
    return `#${routePattern(value.split("#")[1].split("?")[0])}`;
  return name === "href" ? value.replace(/\?[^#]*/, "") : value;
}

/** Page address without query strings. The route pattern stands in for the real hash. */
export function safePageUrl(value: string, route?: string) {
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}${route ? `#${route}` : ""}`;
  } catch {
    return "";
  }
}
