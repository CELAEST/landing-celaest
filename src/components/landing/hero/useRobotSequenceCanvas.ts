"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadRobotBinaryBundle } from "./robot-binary-loader";

export const SALUDO_FRAME_COUNT = 72;
export const SALUDO_FPS = 30;
export const GAZE_FRAME_COUNT = 60;
export const GAZE_REST_INDEX = 17; // 0-based index for gaze_018.webp (neutral 3/4 profile)
export const GAZE_SALUDO_SYNC_INDEX = 59; // 0-based index for gaze_060.webp (matches saludo frame_001 & frame_072)

export type RobotDynamicScene = "gaze" | "saludo" | "explaining" | "listening" | "celebrating";

function getSaludoFrameUrl(indexOneBased: number): string {
  return `/robot_hero_saludo/frame_${String(indexOneBased).padStart(3, "0")}.webp`;
}

function getGazeFrameUrl(indexOneBased: number): string {
  return `/robot_hero_gaze/gaze_${String(indexOneBased).padStart(3, "0")}.webp`;
}

/**
 * Searches radially outward for the closest decoded bitmap to prevent any canvas dropped frames or blank flash.
 */
function findBestBitmap(
  bitmaps: Array<ImageBitmap | null>,
  targetIdx: number,
): { bmp: ImageBitmap; idx: number } | null {
  const maxIdx = bitmaps.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, Math.round(targetIdx)));
  if (bitmaps[clamped]) return { bmp: bitmaps[clamped]!, idx: clamped };

  for (let offset = 1; offset <= maxIdx; offset++) {
    const left = clamped - offset;
    if (left >= 0 && bitmaps[left]) return { bmp: bitmaps[left]!, idx: left };
    const right = clamped + offset;
    if (right <= maxIdx && bitmaps[right]) return { bmp: bitmaps[right]!, idx: right };
  }
  return null;
}

let globalGazeBitmaps: Array<ImageBitmap | null> | null = null;
let globalSaludoBitmaps: Array<ImageBitmap | null> | null = null;

const SESSION_GREETED_KEY = "celaest_robot_greeted";

export function hasBeenGreetedInSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(SESSION_GREETED_KEY) === "true";
  } catch {
    return false;
  }
}

export function markGreetedInSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_GREETED_KEY, "true");
  } catch {}
}

export function clearGreetedSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SESSION_GREETED_KEY);
  } catch {}
}

/**
 * Concurrency-controlled ImageBitmap decoder.
 * Uses a fixed worker pool (2 workers on mobile, 3 on desktop) to eliminate
 * thread pool contention, GC stalls, and frame drops on lower-powered devices.
 */
async function decodeBlobsWithConcurrency(
  blobs: Blob[],
  startIndex: number,
  targetArray: Array<ImageBitmap | null>,
  concurrency = 2,
): Promise<void> {
  let nextIdx = 0;
  async function worker(): Promise<void> {
    let count = 0;
    while (nextIdx < blobs.length) {
      const i = nextIdx++;
      try {
        const bmp = window.matchMedia("(max-width: 760px)").matches
          ? await createImageBitmap(blobs[i], {
              resizeWidth: 640,
              resizeHeight: 360,
              resizeQuality: "medium",
            })
          : await createImageBitmap(blobs[i]);
        targetArray[startIndex + i] = bmp;
      } catch {
        // Continue decoding subsequent frames even if an individual frame fails
      }
      count++;
      if (count % 4 === 0 && nextIdx < blobs.length) {
        await new Promise((resolve) => setTimeout(resolve, 12));
      }
    }
  }
  const workerCount = Math.max(1, Math.min(concurrency, blobs.length));
  const workers = Array.from({ length: workerCount }, () => worker());
  await Promise.all(workers);
}

export function useRobotSequenceCanvas(autoGreet = false) {
  const robotCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const robotCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const robotImgRef = useRef<HTMLImageElement | null>(null);

  const saludoBitmapsRef = useRef<Array<ImageBitmap | null>>(
    globalSaludoBitmaps || Array(SALUDO_FRAME_COUNT).fill(null),
  );
  const gazeBitmapsRef = useRef<Array<ImageBitmap | null>>(
    globalGazeBitmaps || Array(GAZE_FRAME_COUNT).fill(null),
  );
  const isSaludoLoadingRef = useRef<boolean>(false);
  const isGazeLoadingRef = useRef<boolean>(false);
  const isGazeTriggeredRef = useRef<boolean>(false);

  const animRafRef = useRef<number>(0);
  const [currentScene, setCurrentScene] = useState<RobotDynamicScene>("saludo");
  const modeRef = useRef<RobotDynamicScene | "align_to_saludo">("saludo");
  const sceneStartTimeRef = useRef<number>(0);

  const saludoStartTimeRef = useRef<number>(0);
  const targetGazeFrameRef = useRef<number>(GAZE_REST_INDEX);
  const currentGazeFrameRef = useRef<number>(GAZE_SALUDO_SYNC_INDEX);
  const lastDrawnKeyRef = useRef<string>("");

  const drawSequenceFrame = useCallback(
    (bitmaps: Array<ImageBitmap | null>, floatIdx: number, prefix: string) => {
      const maxIdx = bitmaps.length - 1;
      const targetIdx = Math.max(0, Math.min(maxIdx, Math.round(floatIdx)));

      let bmp = bitmaps[targetIdx];

      // Zero-drop fallback: pull closest decoded bitmap if target index is still decoding
      if (!bmp) {
        const best = findBestBitmap(bitmaps, targetIdx);
        if (!best) return false;
        bmp = best.bmp;
      }

      const key = `${prefix}:${targetIdx}`;
      if (lastDrawnKeyRef.current === key) return true;

      const canvas = robotCanvasRef.current;
      if (!canvas) return false;
      let ctx = robotCtxRef.current;
      if (!ctx) {
        ctx = canvas.getContext("2d", { alpha: true });
        robotCtxRef.current = ctx;
      }
      if (!ctx) return false;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);

      lastDrawnKeyRef.current = key;
      canvas.dataset.frame = prefix === "saludo" ? String(targetIdx + 1) : `gaze-${targetIdx + 1}`;

      if (robotImgRef.current) {
        if (robotImgRef.current.style.opacity !== "0.005") {
          robotImgRef.current.style.opacity = "0.005";
        }
      }
      return true;
    },
    [],
  );

  const startLoopIfNeeded = useCallback(() => {
    if (animRafRef.current) return;
    let prevTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const tScene = (now - sceneStartTimeRef.current) / 1000;

      // 1. Full Saludo Wave Playback (Discrete 30 FPS crystal-crisp frames)
      if (modeRef.current === "saludo") {
        if (!saludoStartTimeRef.current) {
          saludoStartTimeRef.current = now;
        }
        const elapsedSec = (now - saludoStartTimeRef.current) / 1000;
        const floatFrame = elapsedSec * SALUDO_FPS;

        if (floatFrame >= SALUDO_FRAME_COUNT - 1) {
          modeRef.current = "gaze";
          setCurrentScene("gaze");
          currentGazeFrameRef.current = GAZE_SALUDO_SYNC_INDEX;
          targetGazeFrameRef.current = GAZE_REST_INDEX;
          drawSequenceFrame(gazeBitmapsRef.current, GAZE_SALUDO_SYNC_INDEX, "gaze");
        } else {
          // Pre-warm gaze bundle at frame 48 (~1.6s in) after the saludo batch has decoded,
          // ensuring zero thread contention during the initial wave on mobile devices
          if (floatFrame >= 48 && !isGazeTriggeredRef.current) {
            isGazeTriggeredRef.current = true;
            void loadGazeBundle();
          }
          drawSequenceFrame(saludoBitmapsRef.current, floatFrame, "saludo");
          animRafRef.current = requestAnimationFrame(tick);
          return;
        }
      }

      // 2. Compute dynamic goal frame based on active scene
      let goal = targetGazeFrameRef.current;
      let speed = 16.0; // High-agility biomechanical speed (120 FPS responsiveness)
      let maxStep = dt * 96.0;

      if (modeRef.current === "align_to_saludo") {
        goal = GAZE_SALUDO_SYNC_INDEX;
        speed = 18.0;
        maxStep = dt * 110.0;
      } else if (modeRef.current === "explaining") {
        // Conversational nodding & scanning between listener and platform
        const nod = Math.sin(tScene * 3.8) * 2.8 + Math.cos(tScene * 2.1) * 1.5;
        const scan = Math.sin(tScene * 1.3) * 6.5;
        goal = Math.max(0, Math.min(GAZE_FRAME_COUNT - 1, GAZE_REST_INDEX + scan + nod));
        speed = 12.0;
        maxStep = dt * 80.0;
      } else if (modeRef.current === "listening") {
        // Attentive forward tilt holding steady contact with subtle breath
        const breath = Math.sin(tScene * 1.1) * 1.2;
        goal = Math.max(0, Math.min(GAZE_FRAME_COUNT - 1, 26 + breath));
        speed = 14.0;
        maxStep = dt * 70.0;
      } else if (modeRef.current === "celebrating") {
        // High-energy celebratory nod & bounce
        const bounce = Math.sin(tScene * 6.5) * Math.exp(-tScene * 0.45) * 8.5;
        goal = Math.max(0, Math.min(GAZE_FRAME_COUNT - 1, GAZE_REST_INDEX + bounce));
        speed = 22.0;
        maxStep = dt * 120.0;
        if (tScene > 3.2) {
          modeRef.current = "gaze";
          setCurrentScene("gaze");
        }
      }

      const cur = currentGazeFrameRef.current;
      const diff = goal - cur;
      const rawStep = diff * (1 - Math.exp(-dt * speed));
      const step = Math.abs(rawStep) > maxStep ? Math.sign(rawStep) * maxStep : rawStep;

      const nextFrame = cur + step;
      currentGazeFrameRef.current = nextFrame;
      drawSequenceFrame(gazeBitmapsRef.current, nextFrame, "gaze");

      // Check alignment to Saludo trigger
      if (modeRef.current === "align_to_saludo") {
        if (Math.abs(GAZE_SALUDO_SYNC_INDEX - nextFrame) < 0.45) {
          currentGazeFrameRef.current = GAZE_SALUDO_SYNC_INDEX;
          modeRef.current = "saludo";
          setCurrentScene("saludo");
          saludoStartTimeRef.current = now;
          drawSequenceFrame(saludoBitmapsRef.current, 0, "saludo");
        }
        animRafRef.current = requestAnimationFrame(tick);
        return;
      }

      // Keep loop running for continuous dynamic scenes (explaining, listening, celebrating)
      if (
        modeRef.current === "explaining" ||
        modeRef.current === "listening" ||
        modeRef.current === "celebrating"
      ) {
        animRafRef.current = requestAnimationFrame(tick);
        return;
      }

      // In idle gaze, settle loop once goal frame is reached
      if (Math.abs(goal - nextFrame) < 0.04) {
        currentGazeFrameRef.current = goal;
        drawSequenceFrame(gazeBitmapsRef.current, goal, "gaze");
        animRafRef.current = 0;
        return;
      }

      animRafRef.current = requestAnimationFrame(tick);
    };

    animRafRef.current = requestAnimationFrame(tick);
  }, [drawSequenceFrame]);

  // Helper to load and decode Saludo bundle (with level 1 memory cache check)
  const loadSaludoBundle = useCallback(async () => {
    if (globalSaludoBitmaps && globalSaludoBitmaps[0]) {
      saludoBitmapsRef.current = globalSaludoBitmaps;
      return globalSaludoBitmaps;
    }
    if (isSaludoLoadingRef.current) return saludoBitmapsRef.current;
    isSaludoLoadingRef.current = true;

    try {
      const blobs = await loadRobotBinaryBundle("/data/robot-saludo.bin", "CSAL");
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const concurrency = isMobile ? 2 : 3;

      // Runway batch: decode first 10 frames (~25ms) so animation starts immediately with zero lag
      const RUNWAY = 10;
      const initialBatch = blobs.slice(0, RUNWAY);
      await decodeBlobsWithConcurrency(initialBatch, 0, saludoBitmapsRef.current, concurrency);

      // Controlled background streaming for remaining frames (10..71) without choking the main thread
      const remainingBlobs = blobs.slice(RUNWAY);
      void decodeBlobsWithConcurrency(
        remainingBlobs,
        RUNWAY,
        saludoBitmapsRef.current,
        concurrency,
      ).then(() => {
        globalSaludoBitmaps = saludoBitmapsRef.current;
      });

      return saludoBitmapsRef.current;
    } catch {
      // Fallback: progressive frame loader with force-cache
      const fallbackPromises: Promise<void>[] = [];
      for (let f = 1; f <= SALUDO_FRAME_COUNT; f++) {
        fallbackPromises.push(
          (async () => {
            try {
              const res = await fetch(getSaludoFrameUrl(f), { cache: "force-cache" });
              const blob = await res.blob();
              const bmp = await createImageBitmap(blob);
              saludoBitmapsRef.current[f - 1] = bmp;
            } catch {}
          })(),
        );
      }
      await Promise.all(fallbackPromises);
      globalSaludoBitmaps = saludoBitmapsRef.current;
      return globalSaludoBitmaps;
    } finally {
      isSaludoLoadingRef.current = false;
    }
  }, []);

  // Helper to load and decode Gaze bundle (with level 1 memory cache check)
  const loadGazeBundle = useCallback(async () => {
    if (globalGazeBitmaps && globalGazeBitmaps[GAZE_REST_INDEX]) {
      gazeBitmapsRef.current = globalGazeBitmaps;
      return globalGazeBitmaps;
    }
    if (isGazeLoadingRef.current) return gazeBitmapsRef.current;
    isGazeLoadingRef.current = true;

    try {
      const blobs = await loadRobotBinaryBundle("/data/robot-gaze.bin", "CGAZ");
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const concurrency = isMobile ? 2 : 3;

      await decodeBlobsWithConcurrency(blobs, 0, gazeBitmapsRef.current, concurrency);
      globalGazeBitmaps = gazeBitmapsRef.current;
      return globalGazeBitmaps;
    } catch {
      // Fallback anchor frames
      const anchors = [1, 8, 15, 23, 31, 39, 47, 54, 60];
      await Promise.all(
        anchors.map(async (idx) => {
          try {
            const res = await fetch(getGazeFrameUrl(idx), { cache: "force-cache" });
            const blob = await res.blob();
            const bmp = await createImageBitmap(blob);
            gazeBitmapsRef.current[idx - 1] = bmp;
          } catch {}
        }),
      );
      return gazeBitmapsRef.current;
    } finally {
      isGazeLoadingRef.current = false;
    }
  }, []);

  // Pre-fetch wrapper for clicks / hovering
  const prefetchSaludo = useCallback(async () => {
    await loadSaludoBundle();
  }, [loadSaludoBundle]);

  // Main Stage-Prioritized Initialization: Welcome Saludo on first user interaction
  useEffect(() => {
    let cancelled = false;
    let started = false;

    const triggerEvents = [
      "pointermove",
      "pointerdown",
      "touchstart",
      "keydown",
      "scroll",
    ] as const;

    const startGreetingSequence = async () => {
      if (started || cancelled) return;
      started = true;
      for (const evt of triggerEvents) {
        window.removeEventListener(evt, startGreetingSequence);
      }

      modeRef.current = "saludo";
      setCurrentScene("saludo");

      await loadSaludoBundle();
      if (cancelled) return;

      if (modeRef.current === "saludo") {
        saludoStartTimeRef.current = performance.now();
        drawSequenceFrame(saludoBitmapsRef.current, 0, "saludo");
        startLoopIfNeeded();
      }
    };

    let frame = 0;
    if (autoGreet) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        modeRef.current = "gaze";
        setCurrentScene("gaze");
      } else {
        frame = requestAnimationFrame(startGreetingSequence);
      }
    } else
      for (const evt of triggerEvents) {
        window.addEventListener(evt, startGreetingSequence, {
          once: true,
          passive: true,
        });
      }

    return () => {
      cancelled = true;
      if (frame) cancelAnimationFrame(frame);
      for (const evt of triggerEvents) {
        window.removeEventListener(evt, startGreetingSequence);
      }
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
      robotCtxRef.current = null;
    };
  }, [autoGreet, drawSequenceFrame, loadSaludoBundle, startLoopIfNeeded]);

  // Set explicit scene
  const setScene = useCallback(
    (scene: RobotDynamicScene) => {
      if (scene === "saludo") {
        isGazeTriggeredRef.current = false;
        void prefetchSaludo();
        if (Math.abs(currentGazeFrameRef.current - GAZE_SALUDO_SYNC_INDEX) < 0.5) {
          currentGazeFrameRef.current = GAZE_SALUDO_SYNC_INDEX;
          modeRef.current = "saludo";
          setCurrentScene("saludo");
          saludoStartTimeRef.current = performance.now();
        } else {
          modeRef.current = "align_to_saludo";
          setCurrentScene("saludo");
        }
      } else {
        modeRef.current = scene;
        setCurrentScene(scene);
        sceneStartTimeRef.current = performance.now();
      }
      startLoopIfNeeded();
    },
    [prefetchSaludo, startLoopIfNeeded],
  );

  const handleRobotClick = useCallback(() => {
    if (autoGreet) {
      if (modeRef.current === "saludo") {
        saludoStartTimeRef.current = performance.now();
        return;
      }
      if (!saludoBitmapsRef.current[0]) {
        void prefetchSaludo().then(() => {
          if (robotCanvasRef.current) setScene("saludo");
        });
        return;
      }
    }
    void prefetchSaludo();
    if (modeRef.current === "saludo" || modeRef.current === "align_to_saludo") return;
    setScene("saludo");
  }, [autoGreet, prefetchSaludo, setScene]);

  const updateGazeFromUV = useCallback(
    (u: number, v: number) => {
      // Proactively warm up saludo when cursor is near robot (u > 0.35)
      if (u > 0.35) {
        void prefetchSaludo();
      }

      if (modeRef.current !== "gaze") return;

      const verticalBias = (0.5 - v) * 4.5;
      let targetFrame = GAZE_REST_INDEX;
      if (u <= 0.24) {
        targetFrame = (u / 0.24) * GAZE_REST_INDEX + verticalBias * 0.4;
      } else {
        const t = Math.min(1, (u - 0.24) / 0.44);
        targetFrame =
          GAZE_REST_INDEX + t * (GAZE_SALUDO_SYNC_INDEX - GAZE_REST_INDEX) + verticalBias;
      }
      targetGazeFrameRef.current = Math.max(0, Math.min(GAZE_FRAME_COUNT - 1, targetFrame));
      startLoopIfNeeded();
    },
    [prefetchSaludo, startLoopIfNeeded],
  );

  const resetGazeToRest = useCallback(() => {
    if (modeRef.current === "gaze") {
      targetGazeFrameRef.current = GAZE_REST_INDEX;
      startLoopIfNeeded();
    }
  }, [startLoopIfNeeded]);

  return {
    robotCanvasRef,
    robotImgRef,
    currentScene,
    setScene,
    handleRobotClick,
    updateGazeFromUV,
    resetGazeToRest,
    prefetchSaludo,
  };
}
