import { describe, expect, it } from "vitest";
import { pageAnalyticsEvent } from "./analytics";

describe("page analytics", () => {
  it("keeps the page path while removing query values and anchors", () => {
    expect(pageAnalyticsEvent({ type: "pageview", url: "https://radar.example/ask/?sql=private-query&search=person%40example.com#results" }))
      .toEqual({ type: "pageview", url: "https://radar.example/ask/" });
  });
  it("preserves profile paths", () => {
    expect(pageAnalyticsEvent({ type: "pageview", url: "https://radar.example/competitors/square/" })?.url)
      .toBe("https://radar.example/competitors/square/");
  });
  it("drops custom events and malformed URLs", () => {
    expect(pageAnalyticsEvent({ type: "event", url: "https://radar.example/" })).toBeNull();
    expect(pageAnalyticsEvent({ type: "pageview", url: "invalid" })).toBeNull();
  });
});
