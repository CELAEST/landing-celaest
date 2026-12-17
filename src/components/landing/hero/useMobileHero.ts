import { useSyncExternalStore } from "react";

// Match the stylesheet and mount only one robot and one video player.
const query = "(max-width: 760px), (max-width: 1024px) and (orientation: portrait)";
function subscribe(update: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
export function useMobileHero() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
