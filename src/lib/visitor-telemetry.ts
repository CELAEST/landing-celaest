import { isProductionHost, isTelemetryBlocked } from "@/lib/telemetry-guard";
import { getUtmAttribution } from "@/lib/utm-attribution";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_CELAEST_API_URL || "https://celaest-back.onrender.com"
).replace(/\/+$/, "");

function getIngestEndpoint(): string {
  if (typeof window !== "undefined" && isProductionHost(window.location.hostname)) {
    return "/api/telemetry/ingest";
  }
  return `${API_BASE_URL}/api/v1/public/telemetry/ingest`;
}

const SESSION_STORAGE_KEY = "celaest_vt_sid";
const VISITOR_STORAGE_KEY = "celaest_vt_vid";

interface TelemetryEventPayload {
  event_type: string;
  path: string;
  section_id?: string;
  section_order?: number;
  scroll_pct?: number;
  dwell_ms?: number;
  cta_name?: string;
  metadata?: Record<string, string>;
}

interface TelemetryBatchPayload {
  session_id: string;
  visitor_id: string;
  surface: string;
  path: string;
  locale: string;
  referrer: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  device_type: "mobile" | "tablet" | "desktop";
  max_scroll_pct: number;
  dwell_seconds: number;
  events: TelemetryEventPayload[];
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateStorageId(storage: Storage | undefined, key: string, prefix: string): string {
  if (!storage) return generateId(prefix);
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const created = generateId(prefix);
    storage.setItem(key, created);
    return created;
  } catch {
    return generateId(prefix);
  }
}

function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

function getReferrerHost(): string {
  if (typeof document === "undefined" || !document.referrer) return "";
  try {
    const host = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (typeof window !== "undefined" && host === window.location.hostname.toLowerCase().replace(/^www\./, "")) {
      return "";
    }
    return host;
  } catch {
    return "";
  }
}

function getCurrentScrollPct(): number {
  if (typeof window === "undefined" || typeof document === "undefined") return 0;
  const doc = document.documentElement;
  const maxScrollable = Math.max(0, doc.scrollHeight - window.innerHeight);
  if (maxScrollable <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round(((window.scrollY || doc.scrollTop) / maxScrollable) * 100)));
}

function getLocaleFromPath(pathname: string): string {
  const seg = pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  return seg === "es" || seg === "en" ? seg : "";
}

function sendPayload(payload: TelemetryBatchPayload, preferBeacon: boolean): void {
  if (typeof window === "undefined" || isTelemetryBlocked()) return;
  const endpoint = getIngestEndpoint();
  const serialized = JSON.stringify(payload);
  if (preferBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      const ok = navigator.sendBeacon(
        endpoint,
        new Blob([serialized], { type: "text/plain;charset=UTF-8" }),
      );
      if (ok) return;
    } catch {
      // Fallback to keepalive fetch
    }
  }
  try {
    void fetch(endpoint, {
      method: "POST",
      body: serialized,
      keepalive: true,
      credentials: "omit",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
    });
  } catch {
    // Silent best-effort telemetry
  }
}

let activeTracker: {
  enqueueCta: (ctaName: string, metadata?: Record<string, string>) => void;
  trackRoute: (pathname: string) => void;
} | null = null;
let lastTrackedPath = "";

/**
 * Starts first-party section & funnel telemetry on landing-celaest.
 * Returns a cleanup callback that flushes remaining dwell time.
 */
export function startVisitorTelemetry(): () => void {
  if (typeof window === "undefined" || isTelemetryBlocked()) {
    return () => {};
  }

  const sessionId = getOrCreateStorageId(window.sessionStorage, SESSION_STORAGE_KEY, "s");
  const visitorId = getOrCreateStorageId(window.localStorage, VISITOR_STORAGE_KEY, "v");
  const startedAt = Date.now();
  const seenSections = new Set<string>();
  const sectionOrderMap = new Map<string, number>();
  const queue: TelemetryEventPayload[] = [];

  let maxScrollPct = getCurrentScrollPct();
  let activeSectionId = "";
  let activeSectionEnteredAt = 0;

  const commitActiveDwell = (emitDwellEvent: boolean): void => {
    if (!activeSectionId || !activeSectionEnteredAt) return;
    const elapsed = Math.max(0, Date.now() - activeSectionEnteredAt);
    activeSectionEnteredAt = document.visibilityState === "visible" ? Date.now() : 0;
    if (emitDwellEvent && elapsed >= 500) {
      queue.push({
        event_type: "section_dwell",
        path: window.location.pathname,
        section_id: activeSectionId,
        section_order: sectionOrderMap.get(activeSectionId) ?? 0,
        scroll_pct: maxScrollPct,
        dwell_ms: elapsed,
      });
    }
  };

  const buildPayload = (events: TelemetryEventPayload[]): TelemetryBatchPayload => {
    const utm = getUtmAttribution();
    const path = window.location.pathname || "/";
    return {
      session_id: sessionId,
      visitor_id: visitorId,
      surface: window.location.hostname || "celaest.com",
      path,
      locale: getLocaleFromPath(path),
      referrer: getReferrerHost(),
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
      device_type: getDeviceType(),
      max_scroll_pct: maxScrollPct,
      dwell_seconds: Math.max(0, Math.round((Date.now() - startedAt) / 1000)),
      events,
    };
  };

  const flush = (preferBeacon: boolean): void => {
    if (isTelemetryBlocked()) {
      queue.length = 0;
      return;
    }
    commitActiveDwell(true);
    if (queue.length === 0) return;
    const batch = queue.splice(0, 25);
    sendPayload(buildPayload(batch), preferBeacon);
  };

  // Emit initial page view immediately so single-screen bounces are captured accurately.
  const initialPath = window.location.pathname || "/";
  lastTrackedPath = initialPath;
  const initialSection = document.querySelector("section[id], #intent-hero")?.id || "page-top";
  sendPayload(
    buildPayload([
      {
        event_type: "page_view",
        path: initialPath,
        section_id: initialSection,
        section_order: 1,
        scroll_pct: maxScrollPct,
      },
    ]),
    false,
  );
  seenSections.add(initialSection);
  sectionOrderMap.set(initialSection, 1);
  activeSectionId = initialSection;
  activeSectionEnteredAt = Date.now();

  const observedElements = new WeakSet<Element>();
  const intersectionObserver =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            if (document.visibilityState !== "visible") return;
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const target = entry.target as HTMLElement;
              const sectionId =
                target.getAttribute("data-telemetry-section") || target.id || "";
              if (!sectionId) continue;

              const order = sectionOrderMap.get(sectionId) ?? 0;
              maxScrollPct = Math.max(maxScrollPct, getCurrentScrollPct());

              if (activeSectionId !== sectionId) {
                commitActiveDwell(true);
                activeSectionId = sectionId;
                activeSectionEnteredAt = Date.now();
              }

              if (!seenSections.has(sectionId)) {
                seenSections.add(sectionId);
                queue.push({
                  event_type: "section_view",
                  path: window.location.pathname || "/",
                  section_id: sectionId,
                  section_order: order,
                  scroll_pct: maxScrollPct,
                });
              }
            }
          },
          { threshold: [0.35] },
        )
      : null;

  const scanSections = (): void => {
    if (!intersectionObserver) return;
    const nodes = document.querySelectorAll("section[id], #intent-hero, [data-telemetry-section]");
    nodes.forEach((el, index) => {
      const htmlEl = el as HTMLElement;
      const sectionId = htmlEl.getAttribute("data-telemetry-section") || htmlEl.id;
      if (!sectionId) return;
      sectionOrderMap.set(sectionId, index + 1);
      if (!observedElements.has(el)) {
        observedElements.add(el);
        intersectionObserver.observe(el);
      }
    });
  };

  scanSections();
  const mainNode = document.querySelector("main") || document.body;
  const mutationObserver =
    typeof MutationObserver !== "undefined"
      ? new MutationObserver(() => scanSections())
      : null;
  mutationObserver?.observe(mainNode, { childList: true, subtree: true });

  const onScroll = (): void => {
    maxScrollPct = Math.max(maxScrollPct, getCurrentScrollPct());
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const onVisibilityChange = (): void => {
    if (document.visibilityState === "hidden") {
      commitActiveDwell(true);
      queue.push({
        event_type: "page_exit",
        path: window.location.pathname || "/",
        section_id: activeSectionId,
        section_order: sectionOrderMap.get(activeSectionId) ?? 0,
        scroll_pct: maxScrollPct,
      });
      flush(true);
    } else if (!activeSectionEnteredAt && activeSectionId) {
      activeSectionEnteredAt = Date.now();
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  const onPageHide = (): void => {
    commitActiveDwell(true);
    queue.push({
      event_type: "page_exit",
      path: window.location.pathname || "/",
      section_id: activeSectionId,
      section_order: sectionOrderMap.get(activeSectionId) ?? 0,
      scroll_pct: maxScrollPct,
    });
    flush(true);
  };
  window.addEventListener("pagehide", onPageHide);

  const flushInterval = window.setInterval(() => flush(false), 8000);

  activeTracker = {
    enqueueCta: (ctaName: string, metadata?: Record<string, string>) => {
      if (isTelemetryBlocked()) return;
      maxScrollPct = Math.max(maxScrollPct, getCurrentScrollPct());
      queue.push({
        event_type: "cta_click",
        path: window.location.pathname || "/",
        section_id: activeSectionId,
        section_order: sectionOrderMap.get(activeSectionId) ?? 0,
        scroll_pct: maxScrollPct,
        cta_name: ctaName,
        metadata,
      });
      flush(false);
    },
    trackRoute: (pathname: string) => {
      if (isTelemetryBlocked() || !pathname || pathname === lastTrackedPath) return;
      lastTrackedPath = pathname;
      commitActiveDwell(true);
      queue.push({
        event_type: "page_view",
        path: pathname,
        section_id: document.querySelector("section[id], #intent-hero")?.id || "page-top",
        section_order: 1,
        scroll_pct: getCurrentScrollPct(),
      });
      flush(false);
      window.setTimeout(scanSections, 150);
    },
  };

  return () => {
    activeTracker = null;
    window.clearInterval(flushInterval);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", onPageHide);
    mutationObserver?.disconnect();
    intersectionObserver?.disconnect();
  };
}

/**
 * Records a first-party CTA click along with the currently active landing section.
 */
export function trackVisitorCtaClick(ctaName: string, metadata?: Record<string, string>): void {
  if (typeof window === "undefined" || isTelemetryBlocked() || !ctaName) return;
  activeTracker?.enqueueCta(ctaName, metadata);
}

/**
 * Records client-side route transitions across landing subpages and re-scans section landmarks.
 */
export function trackVisitorPageView(pathname: string): void {
  if (typeof window === "undefined" || isTelemetryBlocked() || !pathname) return;
  activeTracker?.trackRoute(pathname);
}
