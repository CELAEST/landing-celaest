// @vitest-environment-options {"url":"https://celaest.com/es"}
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { startVisitorTelemetry, trackVisitorCtaClick } from "@/lib/visitor-telemetry";

const post = vi.fn<typeof fetch>();
let stop: (() => void) | undefined;
const batches = () => post.mock.calls.map(([, options]) => JSON.parse(String(options?.body)));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", post);
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(innerHeight);
});

afterEach(() => {
  stop?.();
  stop = undefined;
  localStorage.clear();
  sessionStorage.clear();
  post.mockClear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("starts at zero without overflow and measures real scroll after layout grows", () => {
  stop = startVisitorTelemetry();
  expect(post).toHaveBeenCalledWith(
    "/api/telemetry/ingest",
    expect.objectContaining({
      method: "POST",
      keepalive: true,
      credentials: "omit",
    }),
  );
  expect(batches()[0]).toMatchObject({
    max_scroll_pct: 0,
    events: [{ event_type: "page_view", scroll_pct: 0 }],
  });
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(innerHeight + 400);
  vi.stubGlobal("scrollY", 200);
  window.dispatchEvent(new Event("scroll"));
  trackVisitorCtaClick("demo", { source: "hero" });
  expect(batches()[1]).toMatchObject({
    max_scroll_pct: 50,
    events: [
      { event_type: "cta_click", scroll_pct: 50, cta_name: "demo", metadata: { source: "hero" } },
    ],
  });
});

function visibility(state: DocumentVisibilityState) {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
  document.dispatchEvent(new Event("visibilitychange"));
}

it("counts only visible time even when starting in the background", () => {
  visibility("hidden");
  stop = startVisitorTelemetry();
  vi.advanceTimersByTime(16000);
  visibility("visible");
  vi.advanceTimersByTime(2000);
  visibility("hidden");
  vi.advanceTimersByTime(60000);
  visibility("visible");
  vi.advanceTimersByTime(1000);
  trackVisitorCtaClick("demo");
  expect(batches().map((batch) => batch.dwell_seconds)).toEqual([0, 2, 3]);
  expect(batches()[1].events).toMatchObject([
    { event_type: "section_dwell", dwell_ms: 2000 },
    { event_type: "page_exit" },
  ]);
});

it("caps session and section dwell at 30s of inactivity and resumes without backfill", () => {
  stop = startVisitorTelemetry();
  vi.advanceTimersByTime(60000);
  window.dispatchEvent(new Event("keydown"));
  vi.advanceTimersByTime(2000);
  trackVisitorCtaClick("demo");
  expect(batches().map((batch) => batch.dwell_seconds)).toEqual([0, 8, 16, 24, 30, 32]);
  expect(
    batches()
      .flatMap((batch) => batch.events)
      .map((event) => event.dwell_ms)
      .filter(Boolean),
  ).toEqual([8000, 8000, 8000, 6000, 2000]);
});

it("does not send or recover activity collected under essential-only consent", () => {
  const key = "celaest_cookie_consent";
  localStorage.setItem(key, "essential");
  startVisitorTelemetry()();
  expect(localStorage.getItem("celaest_vt_vid")).toBeNull();
  expect(sessionStorage.getItem("celaest_vt_sid")).toBeNull();
  expect(post).not.toHaveBeenCalled();

  localStorage.setItem(key, "accepted");
  stop = startVisitorTelemetry();
  localStorage.setItem(key, "essential");
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(innerHeight + 400);
  vi.stubGlobal("scrollY", 400);
  window.dispatchEvent(new Event("scroll"));
  vi.advanceTimersByTime(16000);
  trackVisitorCtaClick("private");
  expect(post).toHaveBeenCalledTimes(1);
  localStorage.setItem(key, "accepted");
  vi.stubGlobal("scrollY", 0);
  trackVisitorCtaClick("public");
  expect(batches()[1]).toMatchObject({
    max_scroll_pct: 0,
    dwell_seconds: 0,
    events: [{ cta_name: "public" }],
  });
});
