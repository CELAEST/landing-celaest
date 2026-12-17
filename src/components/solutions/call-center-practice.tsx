"use client";

import { useRef, useState } from "react";
import { Headphones, RotateCcw } from "lucide-react";
import { DASHBOARD_URL, LINGUA_INTERVIEW_URL } from "@/lib/constants";

const turns = [
  {
    customer:
      "I paid for next-day delivery. It’s Friday, my package is still missing, and I need it for a wedding tomorrow!",
    options: [
      [
        "You’ll need to call the courier. We’ve already shipped it.",
        "Trasladas el problema al cliente antes de revisar el envío.",
        "You pass the problem to the customer before checking the shipment.",
      ],
      [
        "I’m sorry it hasn’t arrived. I know you need it tomorrow. Could I have your order number?",
        "Reconoces la urgencia y pides el dato necesario para investigar.",
        "You acknowledge the deadline and ask for the detail you need.",
      ],
      [
        "Don’t worry. I’m sure it’ll arrive tonight.",
        "Todavía no tienes una fecha confirmada. Evita prometer una entrega.",
        "You have no confirmed delivery time yet. Avoid making promises.",
      ],
    ],
    best: 1,
  },
  {
    customer:
      "It’s order 4821. I already spoke to someone yesterday. Why do I have to explain this again?",
    options: [
      [
        "I’ll check yesterday’s notes so you don’t have to repeat yourself. May I put you on hold for a minute?",
        "Explicas qué vas a consultar, pides permiso y das un plazo.",
        "You explain what you will check, ask permission and give a time frame.",
      ],
      [
        "I wasn’t here yesterday. Can you start from the beginning?",
        "Pedir toda la historia de nuevo puede aumentar la frustración. Revisa las notas primero.",
        "Asking for the whole story again can add frustration. Check the notes first.",
      ],
      [
        "Please hold while I look into it.",
        "La frase es cortés, pero falta pedir permiso y explicar cuánto tardarás.",
        "Polite wording, but ask permission and explain how long it will take.",
      ],
    ],
    best: 0,
  },
  {
    customer:
      "The tracking page still says ‘in transit’. Can you guarantee it’ll be here by tomorrow?",
    options: [
      [
        "It’s in transit, so it should be fine.",
        "El estado del envío no confirma una fecha. Falta un paso concreto.",
        "The status does not confirm a date. Offer a concrete next step.",
      ],
      [
        "I can’t guarantee that. Is there anything else?",
        "Eres honesto, pero cierras la conversación con el problema pendiente.",
        "You are honest, but you end the conversation without a plan.",
      ],
      [
        "I can’t guarantee delivery yet. I’ll contact the courier now and email you within an hour, even if I’m still waiting.",
        "Distingues la entrega de la actualización que sí controlas. Usa un plazo que puedas cumplir.",
        "You separate delivery from the update you control. Only offer a deadline you can meet.",
      ],
    ],
    best: 2,
  },
];

function track(name: string) {
  try {
    if (localStorage.getItem("celaest_cookie_consent") === "essential") return;
    (window as Window & { gtag?: (...args: unknown[]) => void }).gtag?.("event", name, {
      source_path: window.location.pathname,
      product: "lingua",
    });
  } catch {
    /* Practice remains available without analytics. */
  }
}

export function CallCenterPractice({ locale }: { locale: string }) {
  const es = locale === "es";
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const turn = turns[step];
  const choice = answers[step];
  const answered = choice !== undefined;
  const done = answers.length === turns.length;
  const score = answers.filter((value, i) => value === turns[i].best).length;
  function advance(next: number) {
    if (next === 0) setAnswers([]);
    setStep(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <section
        id="practice"
        aria-labelledby="call-title"
        className="mb-12 scroll-mt-28 rounded-3xl border border-violet-300/20 bg-gradient-to-br from-violet-950/40 to-zinc-950 p-5 text-white sm:p-8"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-violet-200">
          <Headphones size={18} aria-hidden="true" /> {es ? "Llamada de práctica" : "Practice call"}
          <span className="ml-auto tabular-nums">
            {step + 1} / {turns.length}
          </span>
        </div>
        <div className="my-5 flex gap-2" aria-hidden="true">
          {turns.map((_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded-full ${i <= step ? "bg-violet-400" : "bg-white/10"}`}
            />
          ))}
        </div>
        <h2
          ref={heading}
          id="call-title"
          tabIndex={-1}
          className="scroll-mt-28 text-2xl font-semibold"
        >
          {es ? "Un pedido atrasado" : "A late delivery"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {es
            ? "Elige qué dirías en cada turno. Solo se puntúan tus elecciones. No se usa el micrófono."
            : "Choose what you would say at each turn. Only your choices are scored. No microphone needed."}
        </p>
        <blockquote
          lang="en"
          className="my-6 border-l-2 border-violet-400 pl-4 text-lg leading-relaxed"
        >
          “{turn.customer}”
        </blockquote>
        <div className="grid gap-3">
          {turn.options.map(([line], i) => (
            <button
              key={line}
              type="button"
              lang="en"
              disabled={answered}
              aria-pressed={choice === i}
              onClick={() => {
                if (answered) return;
                setAnswers([...answers, i]);
                requestAnimationFrame(() =>
                  feedback.current?.scrollIntoView({
                    block: step === turns.length - 1 ? "start" : "nearest",
                  }),
                );
                if (!step) track("call_practice_start");
                if (step === turns.length - 1) track("call_practice_complete");
              }}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left leading-relaxed focus-visible:outline-2 focus-visible:outline-violet-300 enabled:cursor-pointer enabled:hover:bg-violet-400/10 ${answered && i === turn.best ? "border-emerald-400 bg-emerald-400/10" : choice === i ? "border-amber-300 bg-amber-300/10" : "border-white/15 bg-white/[0.03]"}`}
            >
              <span className="font-mono text-violet-200">{String.fromCharCode(65 + i)}</span>
              {line}
            </button>
          ))}
        </div>
        <div
          ref={feedback}
          className="scroll-mt-24 scroll-mb-24"
          aria-live="polite"
          aria-atomic="true"
        >
          {answered && (
            <div className="mt-5 space-y-2 text-zinc-200">
              <strong className="text-white">
                {choice === turn.best
                  ? es
                    ? "Buena elección"
                    : "Good choice"
                  : (es ? "Mejor respuesta" : "Best answer") +
                    " · " +
                    String.fromCharCode(65 + turn.best)}
              </strong>
              <p>{turn.options[choice][es ? 1 : 2]}</p>
              {choice !== turn.best && <p>{turn.options[turn.best][es ? 1 : 2]}</p>}
              {done && (
                <h3 className="pt-3 text-xl font-semibold">
                  {es ? "Aciertos" : "Correct choices"} · {score} / {turns.length}
                </h3>
              )}
            </div>
          )}
        </div>
        {answered && !done && (
          <button
            type="button"
            className="mt-5 rounded-full bg-white px-6 py-3 font-medium text-black"
            onClick={() => advance(step + 1)}
          >
            {es ? "Siguiente turno" : "Next turn"}
          </button>
        )}
        {done && (
          <div className="mt-5 grid justify-items-start gap-4 border-t border-white/15 pt-5">
            <p>
              {es
                ? "Ahora responde con tus propias palabras. En Entrevistas de Lingua puedes hablar o escribir y recibir comentarios sobre tu respuesta."
                : "Try answering in your own words. In Lingua Interviews you can speak or type and get feedback on your answer."}
            </p>
            <a
              className="rounded-full bg-white px-5 py-3 font-medium text-black"
              href={DASHBOARD_URL + "/?mode=signup&product=lingua&coupon=WELCOME"}
            >
              {es ? "Probar Lingua 15 días gratis" : "Try Lingua free for 15 days"}
            </a>
            <a className="text-violet-200 underline" href={LINGUA_INTERVIEW_URL}>
              {es ? "Ya tengo acceso a Entrevistas" : "I have access to Interviews"}
            </a>
            <button
              type="button"
              className="flex items-center gap-2 py-2"
              onClick={() => advance(0)}
            >
              <RotateCcw size={16} />
              {es ? "Repetir llamada" : "Try again"}
            </button>
          </div>
        )}
      </section>
      <div id="call-cookie-slot" />
    </>
  );
}
