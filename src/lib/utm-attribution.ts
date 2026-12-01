const UTM_COOKIE_NAME = "celaest_utm_attribution";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
] as const;

export type UtmAttribution = Partial<Record<(typeof UTM_KEYS)[number], string>>;

function getCookieDomain(): string {
  if (typeof window === "undefined") return "";
  const host = window.location.hostname;
  return host === "celaest.com" || host.endsWith(".celaest.com") ? "; domain=.celaest.com" : "";
}

/**
 * Captures UTM and ad click IDs from the current URL into a 30-day
 * cross-subdomain cookie (.celaest.com) and sessionStorage.
 */
export function captureUtmAttribution(): UtmAttribution {
  if (typeof window === "undefined") return {};

  const params = new URLSearchParams(window.location.search);
  const captured: UtmAttribution = {};
  let hasNewValues = false;

  for (const key of UTM_KEYS) {
    const val = params.get(key)?.trim();
    if (val) {
      captured[key] = val.slice(0, 120);
      hasNewValues = true;
    }
  }

  if (hasNewValues) {
    const serialized = JSON.stringify(captured);
    try {
      sessionStorage.setItem(UTM_COOKIE_NAME, serialized);
    } catch {
      // Ignore storage quota errors
    }
    document.cookie = `${UTM_COOKIE_NAME}=${encodeURIComponent(serialized)}; path=/; max-age=2592000; SameSite=Lax${getCookieDomain()}`;
    return captured;
  }

  return getUtmAttribution();
}

/**
 * Reads persisted campaign attribution from sessionStorage or the .celaest.com cookie.
 */
export function getUtmAttribution(): UtmAttribution {
  if (typeof window === "undefined") return {};

  try {
    const fromSession = sessionStorage.getItem(UTM_COOKIE_NAME);
    if (fromSession) {
      return JSON.parse(fromSession) as UtmAttribution;
    }
  } catch {
    // Fallback to cookie
  }

  const prefix = `${UTM_COOKIE_NAME}=`;
  const match = document.cookie.split("; ").find((entry) => entry.startsWith(prefix));

  if (!match) return {};
  try {
    return JSON.parse(decodeURIComponent(match.slice(prefix.length))) as UtmAttribution;
  } catch {
    return {};
  }
}
