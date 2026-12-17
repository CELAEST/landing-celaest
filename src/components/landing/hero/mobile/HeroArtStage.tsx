"use client";

import React from "react";
import { ROBOT_POSTER_DATA_URI } from "../robot-poster-data";

interface HeroArtStageProps {
  robotImgRef: React.RefObject<HTMLImageElement | null>;
  robotCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function HeroArtStage({ robotImgRef, robotCanvasRef }: HeroArtStageProps) {
  return (
    <div className="intent-art" aria-hidden="true">
      <div className="intent-art-glow" />

      <div className="horizon-orbit" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={robotImgRef}
        className="intent-robot intent-robot-img"
        src={ROBOT_POSTER_DATA_URI}
        alt="Asistente de automatizaciones e inteligencia artificial CELAEST"
        width={1280}
        height={720}
        fetchPriority="high"
      />

      <canvas
        ref={robotCanvasRef}
        className="intent-robot intent-robot-canvas"
        width={1280}
        height={720}
        data-frame="poster"
      />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="intent-ridge"
        src="/ridge_shadowed_md.webp"
        srcSet="/ridge_shadowed_sm.webp 760w, /ridge_shadowed_md.webp 1440w, /ridge_shadowed.webp 2172w"
        sizes="(max-width: 768px) 360px, 100vw"
        alt="Infraestructura de software y Malla IA de CELAEST"
        width={2172}
        height={724}
        decoding="async"
      />
    </div>
  );
}
