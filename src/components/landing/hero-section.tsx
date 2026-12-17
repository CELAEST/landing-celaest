"use client";

import { useRef } from "react";
import { DesktopHero } from "./hero/DesktopHero";
import type { InterviewProgress } from "./hero/HeroInterview";
import { MobileHero } from "./hero/mobile/MobileHero";
import { useMobileHero } from "./hero/useMobileHero";

export function HeroSection() {
  // Rotation can unmount MobileHero without ending the interview.
  const interview = useRef<InterviewProgress | null>(null);
  return useMobileHero() ? <MobileHero interview={interview} /> : <DesktopHero />;
}
