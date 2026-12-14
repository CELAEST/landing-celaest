export const OWNER_OPTOUT_KEY = "celaest_ga_optout";

/**
 * Allows telemetry strictly on production celaest.com hosts (blocks localhost and preview URLs).
 */
export function isProductionHost(hostname?: string): boolean {
  const host = (
    hostname ?? (typeof window !== "undefined" ? window.location.hostname : "")
  ).toLowerCase();
  return host === "celaest.com" || host.endsWith(".celaest.com");
}

function getOptOutCookieDomain(): string {
  if (typeof window === "undefined") return "";
  return isProductionHost(window.location.hostname) ? "; domain=.celaest.com" : "";
}

/**
 * Syncs ?owner_optout=1|0 across localStorage and the .celaest.com cookie domain.
 */
export function syncOwnerOptOutFromUrl(): void {
  if (typeof window === "undefined") return;
  try {
    const val = new URLSearchParams(window.location.search)
      .get("owner_optout")
      ?.trim()
      .toLowerCase();
    const domainAttr = getOptOutCookieDomain();
    if (val === "1" || val === "true") {
      try {
        localStorage.setItem(OWNER_OPTOUT_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      document.cookie = `${OWNER_OPTOUT_KEY}=1; path=/; max-age=31536000; SameSite=Lax${domainAttr}`;
    } else if (val === "0" || val === "false") {
      try {
        localStorage.removeItem(OWNER_OPTOUT_KEY);
      } catch {
        // Ignore storage errors
      }
      document.cookie = `${OWNER_OPTOUT_KEY}=; path=/; max-age=0; SameSite=Lax${domainAttr}`;
    }
  } catch {
    // Ignore malformed query strings
  }
}

/**
 * Returns true if the current browser has been marked as internal/owner traffic.
 */
export function isOwnerOptedOut(): boolean {
  if (typeof window === "undefined") return true;
  try {
    if (localStorage.getItem(OWNER_OPTOUT_KEY) === "1") return true;
  } catch {
    // Fallback to cookie check
  }
  try {
    return document.cookie
      .split("; ")
      .some((entry) => entry === `${OWNER_OPTOUT_KEY}=1`);
  } catch {
    return false;
  }
}

/**
 * Returns true when analytics, GTM, or Clarity must not initialize or emit events.
 */
export function isTelemetryBlocked(): boolean {
  if (typeof window === "undefined") return true;
  if (!isProductionHost()) return true;
  if (Boolean(navigator.webdriver)) return true;
  if (isOwnerOptedOut()) return true;
  try {
    if (localStorage.getItem("celaest_cookie_consent") === "essential") return true;
  } catch {
    // Proceed if storage read fails
  }
  return false;
}
