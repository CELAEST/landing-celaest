"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { LinguaInteractiveRobot } from "./lingua-interactive-robot";

export interface LinguaHomeVariantProps {
  onOpenModal: () => void;
  googleHref: string;
  loginHref: string;
}

const VOICE_GREETINGS = [
  "“Hi! Let’s practice your next tech interview.”",
  "“Say it naturally: ‘I’ve spent 3 years building apps.’”",
  "“Your pronunciation score improved +14% this week.”",
];

const SCENARIO_PILLS = [
  { id: "interview", label: "Entrevista", line: "“I've spent 3 years building software.”" },
  { id: "meeting", label: "Reunión", line: "“Could we push the meeting to tomorrow?”" },
  { id: "travel", label: "Viajes", line: "“Could I get a black coffee, please?”" },
] as const;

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

/** 1A: Z-Editorial Interactivo — Large interactive robot Left, crisp editorial copy Right. */
export function LinguaHomeOption1A({ onOpenModal }: LinguaHomeVariantProps) {
  const [step, setStep] = useState(0);

  return (
    <section className="border-y border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-[85rem] px-6 sm:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6">
          <LinguaInteractiveRobot
            whisper={VOICE_GREETINGS[step % VOICE_GREETINGS.length]}
            onInteract={() => setStep((s) => s + 1)}
            showPulse
            caption={
              <span className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.2em] text-zinc-500">
                Mueve el cursor o haz clic en el coach
              </span>
            }
          />
        </div>

        <div className="lg:col-span-6 text-left">
          <div className="inline-flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400 mb-5">
            <span>CELAEST LINGUA</span>
            <span className="w-8 h-px bg-white/25" />
            <span className="text-purple-300">15 DÍAS GRATIS</span>
          </div>

          <h2 className="landing-section-title font-display">
            Habla inglés real{" "}
            <em className="not-italic text-zinc-400 font-normal">con tu tutor IA en vivo.</em>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
            Practica entrevistas técnicas, reuniones y pronunciación directo desde tu navegador. Sin
            tarjeta.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-white/[0.08] py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
            <span>15 días gratis</span>
            <span className="text-white/20">·</span>
            <span>Voz IA 24/7</span>
            <span className="text-white/20">·</span>
            <span>Sin descargas</span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenModal}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <span>Probar 15 días gratis</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              href="/es/solutions/lingua"
              className="text-sm text-zinc-400 hover:text-white transition-colors"
            >
              Ver página completa →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 1B: Z-Editorial + Google 1-Clic — Large interactive robot Left, direct 1-click Google login Right. */
export function LinguaHomeOption1B({ onOpenModal, googleHref }: LinguaHomeVariantProps) {
  const [pulseCount, setPulseCount] = useState(0);
  const [ctaHovered, setCtaHovered] = useState(false);

  return (
    <section className="border-y border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-[85rem] px-6 sm:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6">
          <LinguaInteractiveRobot
            whisper={
              ctaHovered
                ? "“¡Vamos! 15 días gratis sin tarjeta.”"
                : pulseCount === 0
                  ? "“Ready to speak English today?”"
                  : "“15 days free · Zero friction.”"
            }
            expressionOverride={ctaHovered ? "happy" : null}
            onInteract={() => setPulseCount((c) => c + 1)}
            showPulse
          />
        </div>

        <div className="lg:col-span-6 text-left">
          <div className="inline-flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400 mb-5">
            <span>CELAEST LINGUA</span>
            <span className="w-8 h-px bg-white/25" />
            <span className="text-purple-300">ENTRA EN 1 CLIC</span>
          </div>

          <h2 className="landing-section-title font-display">
            Tu tutor de inglés IA{" "}
            <em className="not-italic text-zinc-400 font-normal">listo en tu navegador.</em>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
            Inicia sesión en un clic y entrena entrevistas, conversación y pronunciación IPA hoy
            mismo.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={googleHref}
              onMouseEnter={() => setCtaHovered(true)}
              onMouseLeave={() => setCtaHovered(false)}
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
            >
              <GoogleMark />
              <span>Probar 15 días gratis</span>
            </a>

            <button
              type="button"
              onClick={onOpenModal}
              className="text-sm text-zinc-300 hover:text-white underline underline-offset-4 decoration-white/25 transition-colors px-2 py-2 cursor-pointer"
            >
              o usar correo →
            </button>

            <Link
              href="/es/solutions/lingua"
              className="ml-auto sm:ml-2 inline-flex items-center gap-2.5 text-sm text-zinc-400 hover:text-white transition-colors"
            >
              <span>Ver detalles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 1C: Z-Editorial + Práctica Viva — Large interactive robot Left with 3 whisper scenario tabs. */
export function LinguaHomeOption1C({ onOpenModal }: LinguaHomeVariantProps) {
  const [activeId, setActiveId] = useState<string>("interview");
  const current = SCENARIO_PILLS.find((s) => s.id === activeId) ?? SCENARIO_PILLS[0];

  return (
    <section className="border-y border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-[85rem] px-6 sm:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6">
          <LinguaInteractiveRobot
            whisper={current.line}
            onInteract={() => {
              const idx = SCENARIO_PILLS.findIndex((s) => s.id === current.id);
              const next = SCENARIO_PILLS[(idx + 1) % SCENARIO_PILLS.length];
              setActiveId(next.id);
            }}
            showPulse
            caption={
              <div className="mt-2 inline-flex items-center gap-5 border-b border-white/10 pb-2">
                {SCENARIO_PILLS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className={`text-xs transition-colors cursor-pointer pb-2 -mb-[9px] border-b-2 ${
                      item.id === current.id
                        ? "text-white border-purple-400 font-medium"
                        : "text-zinc-500 border-transparent hover:text-zinc-300"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            }
          />
        </div>

        <div className="lg:col-span-6 text-left">
          <div className="inline-flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400 mb-5">
            <span>CELAEST LINGUA</span>
            <span className="w-8 h-px bg-white/25" />
            <span className="text-purple-300">PRÁCTICA REAL</span>
          </div>

          <h2 className="landing-section-title font-display">
            Inglés natural{" "}
            <em className="not-italic text-zinc-400 font-normal">con corrección al instante.</em>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
            Elige un escenario junto al coach o entra directo con 15 días gratis sin tarjeta.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenModal}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <span>Probar 15 días gratis</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              href="/es/solutions/lingua#lingua-demo"
              className="inline-flex items-center gap-2.5 text-sm text-zinc-300 hover:text-white transition-colors group"
            >
              <span className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center group-hover:border-purple-400/60 transition-colors">
                <Play className="w-3.5 h-3.5 translate-x-[1px]" />
              </span>
              <span>Ver demo (1 min)</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
