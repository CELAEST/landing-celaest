"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRobotSequenceCanvas } from "../useRobotSequenceCanvas";
import { useHeroCinema } from "../useHeroCinema";
import { HeroArtStage } from "./HeroArtStage";
import { HeroIntentCopy } from "./HeroIntentCopy";
import { HeroCinemaStage, type HeroCinemaCopy } from "../HeroCinemaStage";
import { SolutionPicker } from "../SolutionPicker";
import { HeroInterview, type InterviewProgress } from "../HeroInterview";
import { trackVisitorCtaClick } from "@/lib/visitor-telemetry";
import "./hero-mobile.css";

type View = "home" | "solutions" | "interview";
function currentView(): View {
  return window.location.hash === "#soluciones"
    ? "solutions"
    : window.location.hash === "#lingua-demo"
      ? "interview"
      : "home";
}

const GLOW_RADIUS = 130;

export function MobileHero({
  interview,
}: {
  interview: React.RefObject<InterviewProgress | null>;
}) {
  const t = useTranslations("hero.intent");
  const cinemaCopy = t.raw("cinema") as HeroCinemaCopy;
  const [view, setView] = useState<View>("home");
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const show = useCallback(
    (next: View) => {
      if (next !== "interview") interview.current = null;
      setView(next);
    },
    [interview],
  );
  const navigate = useCallback(
    (next: View) => {
      const hash =
        next === "home" ? "#intent-hero" : next === "solutions" ? "#soluciones" : "#lingua-demo";
      if (window.location.hash !== hash) window.history.pushState(null, "", hash);
      show(next);
      if (window.scrollY > 0) window.scrollTo(0, 0);
    },
    [show],
  );
  useEffect(() => {
    const sync = () => show(currentView());
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [show]);
  useEffect(() => {
    if (!first.current)
      panel.current
        ?.querySelector<HTMLElement>(view === "home" ? ".horizon-go" : ".horizon-back")
        ?.focus({ preventScroll: true });
    first.current = false;
    if (view === "home") return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") navigate(view === "interview" ? "solutions" : "home");
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [view, navigate]);
  const heroRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLElement | null>(null);
  const letterRects = useRef<Array<{ el: HTMLElement; x: number; y: number }>>([]);
  const frame = useRef(0);
  const pointer = useRef({ x: -9999, y: -9999 });

  const {
    isOpen: isCinemaOpen,
    isPlaying,
    isBuffering,
    isMuted,
    isMobile,
    currentTime,
    duration,
    videoSrc,
    cinemaRef,
    videoRef,
    triggerRef: ctaRef,
    prefetchCinema,
    openCinema,
    closeCinema,
    togglePlay,
    toggleMute,
    seekToRatio,
    requestFullscreen,
    handleTimeUpdate,
    handleLoadedMetadata,
    handleVideoError,
    setIsPlaying,
    setIsBuffering,
  } = useHeroCinema(heroRef);

  const {
    robotCanvasRef,
    robotImgRef,
    handleRobotClick,
    updateGazeFromUV,
    resetGazeToRest,
    currentScene,
  } = useRobotSequenceCanvas(true);

  const measure = useCallback(() => {
    const root = titleRef.current;
    if (!root) return;
    letterRects.current = Array.from(root.querySelectorAll<HTMLElement>(".intent-letter")).map(
      (el) => {
        const box = el.getBoundingClientRect();
        return { el, x: box.left + box.width / 2, y: box.top + box.height / 2 };
      },
    );
  }, []);

  // Lazy measurement on pointer interaction - zero forced reflows during initial load
  useEffect(() => {
    const handleResize = () => {
      letterRects.current = [];
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  const paint = useCallback(() => {
    frame.current = 0;
    const { x, y } = pointer.current;

    const hero = heroRef.current;
    if (hero) {
      const u = Math.max(0, Math.min(1, x / window.innerWidth));
      const v = Math.max(0, Math.min(1, y / window.innerHeight));
      const nx = u - 0.5;
      const ny = v - 0.5;
      hero.style.setProperty("--px", nx.toFixed(3));
      hero.style.setProperty("--py", ny.toFixed(3));
      updateGazeFromUV(u, v);
    }

    if (letterRects.current.length === 0) {
      measure();
    }

    for (const { el, x: cx, y: cy } of letterRects.current) {
      const distance = Math.hypot(x - cx, y - cy);
      const falloff = Math.max(0, 1 - distance / GLOW_RADIUS);
      el.style.setProperty("--glow", (falloff * falloff).toFixed(3));
    }
  }, [measure, updateGazeFromUV]);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (
      view !== "home" ||
      event.pointerType === "touch" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    pointer.current = { x: event.clientX, y: event.clientY };
    if (!frame.current) frame.current = requestAnimationFrame(paint);
  };

  const handlePointerLeave = () => {
    pointer.current = { x: -9999, y: -9999 };
    for (const { el } of letterRects.current) el.style.setProperty("--glow", "0");
    heroRef.current?.style.setProperty("--px", "0");
    heroRef.current?.style.setProperty("--py", "0");
    resetGazeToRest();
  };

  return (
    <section
      className={`intent-hero ${isCinemaOpen ? "is-cinema" : ""}`}
      aria-label={t("sectionAria")}
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div id="intent-hero" ref={panel} className="intent-stage" data-view={view}>
        <div
          className="horizon-home"
          hidden={view !== "home"}
          inert={isCinemaOpen || view !== "home"}
        >
          <div className="horizon-scene">
            <HeroArtStage robotImgRef={robotImgRef} robotCanvasRef={robotCanvasRef} />

            <button
              type="button"
              className="intent-robot-hitbox"
              onClick={handleRobotClick}
              data-scene={currentScene}
              aria-label={t("robotAria")}
              title={t("robotTitle")}
              tabIndex={isCinemaOpen ? -1 : 0}
            >
              <span>{t("wave")}</span>
            </button>
          </div>

          <HeroIntentCopy
            titleRef={titleRef}
            kickerLine1={t("kickerLine1")}
            kickerLine2={t("kickerLine2")}
            titleSmall={t("titleSmall")}
            titleMain={t("titleMain")}
            titleConnector={t("titleConnector")}
            titleResult={t("titleResult")}
            titleAria={t("mobileTitleAria")}
            description={t("mobileDescription")}
            ctaLabel={t("cta")}
            ctaAria={t("ctaAria")}
            ctaRef={ctaRef}
            explore={t("explore")}
            onExplore={() => {
              trackVisitorCtaClick("hero_explore_solutions");
              navigate("solutions");
            }}
            onCtaClick={openCinema}
            onCtaPrefetch={prefetchCinema}
          />
        </div>
        {view === "solutions" && (
          <SolutionPicker
            onBack={() => navigate("home")}
            onPractice={() => {
              trackVisitorCtaClick("hero_interview_start");
              navigate("interview");
            }}
          />
        )}
        {view === "interview" && (
          <HeroInterview progress={interview} onBack={() => navigate("solutions")} />
        )}
        <HeroCinemaStage
          isOpen={isCinemaOpen}
          isPlaying={isPlaying}
          isBuffering={isBuffering}
          isMuted={isMuted}
          isMobile={isMobile}
          currentTime={currentTime}
          duration={duration}
          videoSrc={videoSrc}
          cinemaRef={cinemaRef}
          videoRef={videoRef}
          copy={cinemaCopy}
          onClose={closeCinema}
          onTogglePlay={togglePlay}
          onToggleMute={toggleMute}
          onSeekRatio={seekToRatio}
          onFullscreen={requestFullscreen}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlayStateChange={setIsPlaying}
          onBufferingChange={setIsBuffering}
          onVideoError={handleVideoError}
        />
      </div>
      <div id="home-cookie-slot" />
    </section>
  );
}
