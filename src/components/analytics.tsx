"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Clarity from "@microsoft/clarity";
import { CLARITY_PROJECT_ID, GA_MEASUREMENT_ID, GOOGLE_TAG_ID } from "@/lib/constants";
import { resolveClickConversionEvent } from "@/lib/analytics-events";
import { captureUtmAttribution, getUtmAttribution } from "@/lib/utm-attribution";
import { isTelemetryBlocked, syncOwnerOptOutFromUrl } from "@/lib/telemetry-guard";
import {
  startVisitorTelemetry,
  trackVisitorCtaClick,
  trackVisitorPageView,
} from "@/lib/visitor-telemetry";

type GtagFn = (command: string, eventName: string, params?: Record<string, string>) => void;

let scriptsInjected = false;

function injectDeferredTelemetry() {
  if (scriptsInjected || typeof document === "undefined") return;
  if (isTelemetryBlocked()) return;
  scriptsInjected = true;

  if (!GOOGLE_TAG_ID && GA_MEASUREMENT_ID) {
    const gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(gaScript);
  }

  if (GOOGLE_TAG_ID) {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({
      "gtm.start": Date.now(),
      event: "gtm.js",
    });
    const gtmScript = document.createElement("script");
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_ID}`;
    document.head.appendChild(gtmScript);
  }

  if (CLARITY_PROJECT_ID) {
    try {
      Clarity.init(CLARITY_PROJECT_ID);
    } catch {
      // Safe no-op if Clarity is blocked by browser privacy extensions
    }
  }
}

export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) {
      trackVisitorPageView(pathname);
    }
  }, [pathname]);

  useEffect(() => {
    syncOwnerOptOutFromUrl();
    if (isTelemetryBlocked()) return;
    captureUtmAttribution();
    const stopVisitorTelemetry = startVisitorTelemetry();

    const triggerEvents = [
      "pointermove",
      "pointerdown",
      "touchstart",
      "keydown",
      "scroll",
    ] as const;

    const onFirstInteraction = () => {
      for (const evt of triggerEvents) {
        window.removeEventListener(evt, onFirstInteraction);
      }
      injectDeferredTelemetry();
    };

    for (const evt of triggerEvents) {
      window.addEventListener(evt, onFirstInteraction, {
        once: true,
        passive: true,
      });
    }

    // Fallback after initial paint so Meta Pixel & GTM still capture ad clicks without mouse movement
    const fallbackTimer = window.setTimeout(onFirstInteraction, 1500);

    const handleDocumentClick = (event: MouseEvent) => {
      if (isTelemetryBlocked()) return;
      injectDeferredTelemetry();

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      const trigger = target?.closest('button[data-lingua-quick-start="open"]');
      if (!anchor && !trigger) return;

      const href = anchor?.getAttribute("href") ?? null;
      const label = anchor?.getAttribute("aria-label") || anchor?.textContent || "";
      const payload = trigger
        ? { name: "lingua_trial_modal_open", params: { source_path: window.location.pathname } }
        : resolveClickConversionEvent(href, window.location.pathname, label);

      if (!payload) return;

      trackVisitorCtaClick(payload.name, payload.params);

      const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
      if (typeof gtag === "function") {
        gtag("event", payload.name, {
          ...getUtmAttribution(),
          ...payload.params,
        });
      }

      if (CLARITY_PROJECT_ID) {
        try {
          Clarity.event(payload.name);
        } catch {
          // Ignore if Clarity is not yet initialized
        }
      }
    };

    document.addEventListener("click", handleDocumentClick, { passive: true });
    return () => {
      stopVisitorTelemetry();
      window.clearTimeout(fallbackTimer);
      for (const evt of triggerEvents) {
        window.removeEventListener(evt, onFirstInteraction);
      }
      document.removeEventListener("click", handleDocumentClick);
    };
  }, []);

  return null;
}
