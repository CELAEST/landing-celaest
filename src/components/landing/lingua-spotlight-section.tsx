"use client";

import React, { useState } from "react";
import { Link } from "@/i18n/navigation";
import { DASHBOARD_URL } from "@/lib/constants";
import { LinguaInteractiveRobot } from "./lingua-interactive-robot";
import {
  LinguaQuickStartProvider,
  LinguaQuickStartTrigger,
  type LinguaQuickModalCopy,
} from "../solutions/lingua-quick-start-modal";

export interface LinguaHomeCopy {
  eyebrowLeft: string;
  eyebrowRight: string;
  title1: string;
  title2: string;
  subtitle: string;
  specs: string[];
  primaryCta: string;
  emailCta: string;
  detailsCta: string;
  whisperIdle: string;
  whisperHover: string;
  whisperClicks: string[];
}

interface LinguaSpotlightSectionProps {
  copy: LinguaHomeCopy;
  quickModal: LinguaQuickModalCopy;
}

function GoogleMark() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.98-2.19-6.96-5.13H1.04v3.14C3.05 21.17 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.04 14.04A7.18 7.18 0 0 1 4.66 12c0-.71.13-1.4.38-2.04V6.82H1.04A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.04 5.18l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.83 1.04 6.82l4 3.14C6.02 6.94 8.76 4.75 12 4.75Z"
      />
    </svg>
  );
}

/**
 * Clean Z-Pattern Lingua showcase positioned right below the Hero:
 * Expressive cursor-tracking robot on the Left, direct 1-click trial CTA on the Right.
 */
export function LinguaSpotlightSection({ copy, quickModal }: LinguaSpotlightSectionProps) {
  const [ctaHovered, setCtaHovered] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const googleHref = `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME&provider=google`;
  const loginHref = `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME`;

  const whisper = ctaHovered
    ? copy.whisperHover
    : clickCount > 0 && copy.whisperClicks.length > 0
      ? copy.whisperClicks[(clickCount - 1) % copy.whisperClicks.length]
      : copy.whisperIdle;

  return (
    <LinguaQuickStartProvider copy={quickModal} googleHref={googleHref} loginHref={loginHref}>
      <section
        id="lingua"
        aria-labelledby="lingua-spotlight-title"
        className="relative border-y border-white/[0.08] py-16 sm:py-24"
      >
        <div className="eco-container max-w-[85rem] mx-auto px-6 sm:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <LinguaInteractiveRobot
              whisper={whisper}
              expressionOverride={ctaHovered ? "happy" : null}
              onInteract={() => setClickCount((c) => c + 1)}
            />
          </div>

          <div className="lg:col-span-6 text-left">
            <div className="inline-flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400 mb-5">
              <span>{copy.eyebrowLeft}</span>
              <span className="w-8 h-px bg-white/25" />
              <span className="text-purple-300">{copy.eyebrowRight}</span>
            </div>

            <h2 id="lingua-spotlight-title" className="landing-section-title font-display">
              {copy.title1} <em className="not-italic text-zinc-400 font-normal">{copy.title2}</em>
            </h2>

            <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
              {copy.subtitle}
            </p>

            {copy.specs.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-white/[0.08] py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                {copy.specs.map((spec, idx) => (
                  <React.Fragment key={spec}>
                    {idx > 0 && <span className="text-white/20">·</span>}
                    <span>{spec}</span>
                  </React.Fragment>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href={googleHref}
                onMouseEnter={() => setCtaHovered(true)}
                onMouseLeave={() => setCtaHovered(false)}
                className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
              >
                <GoogleMark />
                <span>{copy.primaryCta}</span>
              </a>

              <LinguaQuickStartTrigger className="text-sm text-zinc-300 hover:text-white underline underline-offset-4 decoration-white/25 transition-colors px-2 py-2 cursor-pointer">
                {copy.emailCta}
              </LinguaQuickStartTrigger>

              <Link
                href="/solutions/lingua"
                prefetch={false}
                className="text-sm text-zinc-400 hover:text-white transition-colors"
              >
                {copy.detailsCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </LinguaQuickStartProvider>
  );
}
