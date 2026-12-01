"use client";

import React, { useEffect, useRef, useState } from "react";

export type RobotExpression = "normal" | "happy" | "wink" | "excited";

interface LinguaInteractiveRobotProps {
  whisper?: string;
  onInteract?: () => void;
  showPulse?: boolean;
  expressionOverride?: RobotExpression | null;
  caption?: React.ReactNode;
}

const CLICK_EXPRESSIONS: RobotExpression[] = ["happy", "wink", "excited", "normal"];

/**
 * Interactive free-floating Lingua robot whose glowing cyan eyes smoothly track
 * the user's cursor across the section, blink naturally, and change expressions.
 */
export function LinguaInteractiveRobot({
  whisper,
  onInteract,
  showPulse = false,
  expressionOverride = null,
  caption,
}: LinguaInteractiveRobotProps) {
  const containerRef = useRef<HTMLButtonElement | null>(null);
  const [look, setLook] = useState({ dx: 0, dy: 0, gx: 50, gy: 50 });
  const [clickIdx, setClickIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.28;
      const maxDistX = Math.max(260, window.innerWidth * 0.38);
      const maxDistY = Math.max(220, window.innerHeight * 0.35);
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / maxDistX));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / maxDistY));
      const gx = Math.max(15, Math.min(85, ((e.clientX - rect.left) / rect.width) * 100));
      const gy = Math.max(15, Math.min(85, ((e.clientY - rect.top) / rect.height) * 100));
      setLook({ dx, dy, gx, gy });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 140);
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  const baseExpression: RobotExpression =
    expressionOverride ??
    (clickIdx > 0
      ? CLICK_EXPRESSIONS[clickIdx % CLICK_EXPRESSIONS.length]
      : isHovered
        ? "happy"
        : "normal");

  const eyeShiftX = look.dx * 11;
  const eyeShiftY = look.dy * 6;
  const tiltX = -look.dy * 7;
  const tiltY = look.dx * 9;

  const handleClick = () => {
    setPopped(true);
    window.setTimeout(() => setPopped(false), 300);
    setClickIdx((idx) => idx + 1);
    onInteract?.();
  };

  return (
    <div className="relative flex flex-col items-center justify-center">
      {whisper && (
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 backdrop-blur-sm transition-all">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs sm:text-sm text-zinc-100 font-normal">{whisper}</span>
        </div>
      )}

      <button
        ref={containerRef}
        type="button"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
        aria-label="Interactuar con Lingua AI Coach"
        className="group relative h-72 w-72 sm:h-96 sm:w-96 lg:h-[430px] lg:w-[430px] flex items-center justify-center cursor-pointer focus:outline-none"
      >
        <div
          className="absolute inset-4 rounded-full blur-3xl transition-opacity duration-300 opacity-85 group-hover:opacity-100"
          style={{
            background: `radial-gradient(circle at ${look.gx}% ${look.gy}%, rgba(167,139,250,0.32), rgba(56,189,248,0.14) 48%, transparent 74%)`,
          }}
        />

        {showPulse && (
          <span
            aria-hidden="true"
            className="absolute inset-12 rounded-full border border-purple-400/20 scale-95 group-hover:scale-105 group-hover:border-purple-400/40 transition-all duration-500"
          />
        )}

        <div
          className="lingua-robot-float relative z-10 h-full w-full transition-transform duration-150 ease-out"
          style={{
            transform: `perspective(950px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${popped ? 1.05 : 1})`,
          }}
        >
          <img
            src="/images/lingua-robot.webp"
            alt="CELAEST Lingua Tutor IA"
            className="h-full w-full object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.82)] select-none"
          />

          {/* Seamless near-black visor overlay masking baked eyes + rendering cursor-tracking face */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[15%] left-[33%] w-[34%] h-[22%] rounded-[40%] bg-[#010102] flex items-center justify-center overflow-hidden"
          >
            <svg
              viewBox="0 0 120 68"
              className="w-[82%] h-[78%] transition-transform duration-75 ease-out"
              style={{
                transform: `translate3d(${eyeShiftX}px, ${eyeShiftY}px, 0)`,
                filter: "drop-shadow(0 0 8px rgba(103, 232, 249, 0.85))",
              }}
            >
              {baseExpression === "happy" ? (
                <g fill="none" stroke="#67e8f9" strokeWidth="7.5" strokeLinecap="round">
                  <path d="M22 39 Q34 22 46 39" />
                  <path d="M74 39 Q86 22 98 39" />
                </g>
              ) : baseExpression === "wink" ? (
                <g>
                  <path
                    d="M22 38 Q34 22 46 38"
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                  />
                  <rect
                    x="77"
                    y="19"
                    width="18"
                    height="24"
                    rx="9"
                    fill="#67e8f9"
                    className="transition-transform duration-100 origin-center"
                    style={{ transform: isBlinking ? "scaleY(0.14)" : "scaleY(1)" }}
                  />
                </g>
              ) : baseExpression === "excited" ? (
                <g>
                  <rect x="24" y="16" width="20" height="26" rx="10" fill="#a5f3fc" />
                  <rect x="76" y="16" width="20" height="26" rx="10" fill="#a5f3fc" />
                  <path
                    d="M49 50 Q60 59 71 50"
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g>
                  <rect
                    x="25"
                    y="18"
                    width="18"
                    height="25"
                    rx="9"
                    fill="#67e8f9"
                    style={{
                      transformOrigin: "34px 30px",
                      transform: isBlinking ? "scaleY(0.14)" : "scaleY(1)",
                      transition: "transform 110ms ease",
                    }}
                  />
                  <rect
                    x="77"
                    y="18"
                    width="18"
                    height="25"
                    rx="9"
                    fill="#67e8f9"
                    style={{
                      transformOrigin: "86px 30px",
                      transform: isBlinking ? "scaleY(0.14)" : "scaleY(1)",
                      transition: "transform 110ms ease",
                    }}
                  />
                </g>
              )}
            </svg>
          </div>
        </div>
      </button>

      {caption}
    </div>
  );
}
