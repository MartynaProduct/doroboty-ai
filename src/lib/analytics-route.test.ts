import { describe, expect, it } from "vitest";
import { isPrivateRoute, routePattern, safePageUrl } from "./analytics-route";

describe("analytics routes", () => {
  it("replaces record identifiers with a pattern", () => {
    expect(routePattern("/oferty/tekst-wpisany-przez-osobe")).toBe("/oferty/:slug");
    expect(routePattern("/app/kandydaci/app-1")).toBe("/app/kandydaci/:id");
    expect(routePattern("/app/aplikacje/app-1/wyslano")).toBe("/app/aplikacje/:id/wyslano");
  });
  it("keeps fixed views and hides unknown paths", () => {
    expect(routePattern("/")).toBe("/");
    expect(routePattern("/app/kandydaci/porownaj")).toBe("/app/kandydaci/porownaj");
    expect(routePattern("/cokolwiek/jan-kowalski")).toBe("/unknown");
  });
  it("treats sign-in, applying and the workspace as private", () => {
    for (const path of ["/app", "/app/profil", "/aplikuj/x", "/auth/sign-in"])
      expect(isPrivateRoute(path)).toBe(true);
    for (const path of ["/", "/oferty", "/oferty/app", "/metodologia"])
      expect(isPrivateRoute(path)).toBe(false);
  });
  it("builds page addresses without query strings or the original hash", () => {
    const address = "https://example.test/app/?a=1#/oferty/sekret?q=sekret";
    expect(safePageUrl(address, "/oferty/:slug")).toBe("https://example.test/app/#/oferty/:slug");
    expect(safePageUrl(address)).toBe("https://example.test/app/");
    expect(safePageUrl("not a url")).toBe("");
  });
});
