"use client";

import React, { useState } from "react";
import { ArrowRight, Play } from "lucide-react";

const WHISPER_SCENARIOS = [
  { id: "interview", label: "Entrevista", phrase: "“I've spent 3 years building software.”" },
  { id: "meeting", label: "Reunión", phrase: "“Could we push the meeting to tomorrow?”" },
  { id: "travel", label: "Viajes", phrase: "“Could I get a black coffee, please?”" },
] as const;

interface VariantProps {
  onOpenModal: () => void;
  googleHref: string;
  loginHref: string;
}

function RobotStage({ caption }: { caption?: React.ReactNode }) {
  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative h-64 w-64 sm:h-80 sm:w-80 flex items-center justify-center">
        <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.22),rgba(56,189,248,0.08)_55%,transparent_75%)] blur-2xl" />
        <img
          src="/images/lingua-robot.webp"
          alt="CELAEST Lingua Tutor IA"
          className="lingua-robot-float relative z-10 h-full w-full object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.75)]"
        />
      </div>
      {caption}
    </div>
  );
}

/** Option A: Zero-Box Editorial Hero matching the main CELAEST Hero rhythm. */
export function LinguaVariantEditorial({ googleHref, loginHref }: VariantProps) {
  return (
    <div className="grid lg:grid-cols-12 gap-12 items-center min-h-[72vh]">
      <div className="lg:col-span-7 text-left">
        <div className="inline-flex items-center gap-4 text-[11px] uppercase tracking-[0.26em] text-zinc-400 mb-6">
          <span>CELAEST LINGUA</span>
          <span className="w-8 h-px bg-white/25" />
          <span className="text-purple-300">15 días gratis</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold tracking-[-0.03em] leading-[1.06] text-white">
          Habla inglés real{" "}
          <span className="font-normal text-zinc-400">en entrevistas y reuniones.</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed font-normal">
          Tu tutor IA en vivo desde el navegador. Entra en 1 clic, recibe 15 días sin tarjeta y
          practica hoy mismo.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-4">
          <a
            href={googleHref}
            className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
          >
            <span>Empezar gratis con Google</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <a
            href={loginHref}
            className="text-sm text-zinc-400 hover:text-white underline underline-offset-4 decoration-white/25 transition-colors px-2 py-2"
          >
            o usar correo
          </a>

          <a
            href="#demo"
            className="ml-auto sm:ml-2 inline-flex items-center gap-3 text-sm text-zinc-200 hover:text-white transition-colors group"
          >
            <span className="h-11 w-11 rounded-full border border-white/25 flex items-center justify-center group-hover:border-purple-400/70 transition-colors">
              <Play className="w-4 h-4 translate-x-[1px]" />
            </span>
            <span>Ver demo (1 min)</span>
          </a>
        </div>
      </div>

      <div className="lg:col-span-5">
        <RobotStage
          caption={
            <p className="mt-3 text-xs tracking-wide text-zinc-400 text-center">
              Voz en tiempo real · Sin descargas · COP $28.000/mes después
            </p>
          }
        />
      </div>
    </div>
  );
}

/** Option B: Pure centered minimal layout with maximum breathing room. */
export function LinguaVariantAppleMinimal({ onOpenModal }: VariantProps) {
  return (
    <div className="mx-auto max-w-3xl text-center flex flex-col items-center justify-center min-h-[72vh]">
      <div className="relative h-48 w-48 sm:h-56 sm:w-56 flex items-center justify-center mb-4">
        <div className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.22),transparent_70%)] blur-xl" />
        <img
          src="/images/lingua-robot.webp"
          alt="CELAEST Lingua"
          className="lingua-robot-float relative z-10 h-full w-full object-contain"
        />
      </div>

      <span className="text-[11px] uppercase tracking-[0.26em] text-purple-300 mb-4">
        CELAEST LINGUA · 15 DÍAS GRATIS
      </span>

      <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-[-0.03em] leading-[1.06] text-white">
        Tu tutor de inglés IA,{" "}
        <span className="font-normal text-zinc-400">sin complicaciones.</span>
      </h1>

      <p className="mt-5 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
        Practica entrevistas, reuniones y pronunciación directo en tu navegador. Sin tarjeta.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={onOpenModal}
          className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
        >
          <span>Probar 15 días gratis</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <a
          href="#demo"
          className="px-4 py-3 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          Ver demo 1 min →
        </a>
      </div>
    </div>
  );
}

/** Option C: Zero-Box split hero with subtle underlined 1-line whisper tabs under the robot. */
export function LinguaVariantWhisper({ onOpenModal, googleHref }: VariantProps) {
  const [activeId, setActiveId] = useState<string>("interview");
  const current = WHISPER_SCENARIOS.find((s) => s.id === activeId) ?? WHISPER_SCENARIOS[0];

  return (
    <div className="grid lg:grid-cols-12 gap-12 items-center min-h-[72vh]">
      <div className="lg:col-span-7 text-left">
        <span className="inline-block text-[11px] uppercase tracking-[0.26em] text-zinc-400 mb-6">
          CELAEST LINGUA · <span className="text-purple-300">15 DÍAS SIN TARJETA</span>
        </span>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold tracking-[-0.03em] leading-[1.06] text-white">
          Inglés natural <span className="font-normal text-zinc-400">con corrección en vivo.</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
          Entrena conversación real, lectura y entrevistas en tu navegador. Activa tus 15 días en un
          clic.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-4">
          <a
            href={googleHref}
            className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
          >
            <span>Entrar gratis con Google</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onOpenModal}
            className="rounded-full border border-white/20 px-6 py-3.5 text-sm text-zinc-200 hover:border-purple-400/50 hover:text-white transition-colors cursor-pointer"
          >
            Otras opciones de acceso
          </button>
        </div>
      </div>

      <div className="lg:col-span-5">
        <RobotStage
          caption={
            <div className="mt-2 text-center max-w-xs">
              <div className="inline-flex items-center gap-4 border-b border-white/10 pb-2">
                {WHISPER_SCENARIOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className={`text-xs transition-colors cursor-pointer pb-1 -mb-[9px] border-b-2 ${
                      item.id === current.id
                        ? "text-white border-purple-400 font-medium"
                        : "text-zinc-500 border-transparent hover:text-zinc-300"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-zinc-200 font-normal">{current.phrase}</p>
            </div>
          }
        />
      </div>
    </div>
  );
}
