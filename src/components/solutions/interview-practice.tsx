"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Headphones, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { DASHBOARD_URL, LINGUA_INTERVIEW_URL } from "@/lib/constants";

const RESPONSE_SECONDS = 60;

interface InterviewQuestion {
  id: string;
  title: string;
  summary: string;
  example: string;
}

interface InterviewPracticeProps {
  questions: InterviewQuestion[];
  locale: string;
}

export function InterviewPractice({ questions, locale }: InterviewPracticeProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(RESPONSE_SECONDS);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const question = questions[questionIndex];
  const spanish = locale === "es";

  useEffect(() => {
    if (endsAt === null) return;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) setEndsAt(null);
    }, 200);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  function resetTimer() {
    setEndsAt(null);
    setSecondsLeft(RESPONSE_SECONDS);
  }

  function selectQuestion(index: number) {
    if (index === questionIndex) return;
    if (audioRef.current && !audioRef.current.paused) audioRef.current.pause();
    setPlaying(false);
    setAudioError(false);
    setQuestionIndex(index);
    resetTimer();
  }

  async function toggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }

    setAudioError(false);
    try {
      await audio.play();
    } catch (error) {
      if (
        audioRef.current === audio &&
        !(error instanceof DOMException && error.name === "AbortError")
      ) {
        setAudioError(true);
      }
    }
  }

  function toggleTimer() {
    if (endsAt !== null) {
      setSecondsLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
      setEndsAt(null);
      return;
    }

    const duration = secondsLeft || RESPONSE_SECONDS;
    setSecondsLeft(duration);
    setEndsAt(Date.now() + duration * 1000);
  }

  const timerLabel =
    endsAt !== null
      ? spanish
        ? "Pausar"
        : "Pause"
      : secondsLeft > 0 && secondsLeft < RESPONSE_SECONDS
        ? spanish
          ? "Continuar"
          : "Resume"
        : spanish
          ? "Iniciar 60 s"
          : "Start 60 sec";
  const time =
    secondsLeft === RESPONSE_SECONDS ? "1:00" : "0:" + String(secondsLeft).padStart(2, "0");

  return (
    <section
      id="practice"
      aria-labelledby="interview-practice-heading"
      className="mb-12 scroll-mt-24 overflow-hidden rounded-3xl border border-violet-300/25 bg-[#101018] text-zinc-100 shadow-[0_18px_65px_-40px_#8b5cf6]"
    >
      <header className="border-b border-white/10 bg-gradient-to-br from-[#261a3f] to-[#14121d] p-5 sm:p-7">
        <h2
          id="interview-practice-heading"
          className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          {spanish ? "Ensayo guiado de entrevista en inglés" : "Guided English interview rehearsal"}
        </h2>
        <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-zinc-300">
          {spanish
            ? "Escucha las preguntas, ensaya tu respuesta por tu cuenta y compárala con el ejemplo. Este ejercicio no graba ni evalúa tu voz."
            : "Listen to the questions, rehearse on your own, and compare with the sample. This exercise does not record or assess your voice."}
        </p>
      </header>

      <div className="space-y-5 p-5 sm:p-7">
        <nav aria-label={spanish ? "Preguntas del simulacro" : "Interview questions"}>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/30 p-1">
            {questions.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectQuestion(index)}
                aria-pressed={index === questionIndex}
                className="min-h-11 cursor-pointer rounded-lg px-1 text-xs font-medium text-zinc-300 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-violet-300 aria-pressed:bg-violet-300/20 aria-pressed:text-violet-100 sm:text-sm"
              >
                {spanish ? "Pregunta" : "Question"} {index + 1}
              </button>
            ))}
          </div>
        </nav>

        <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
          <p
            className="font-display text-xl font-semibold leading-snug text-white sm:text-2xl"
            lang="en"
            aria-live="polite"
          >
            {question.title}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">{question.summary}</p>
          <audio
            key={question.id}
            ref={audioRef}
            src={"/audio/interview/question-" + (questionIndex + 1) + ".mp3"}
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={() => {
              setPlaying(false);
              setAudioError(true);
            }}
          />
          <button
            type="button"
            onClick={toggleAudio}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-violet-300/25 px-3.5 text-sm text-violet-100 transition hover:bg-violet-300/10 focus-visible:outline-2 focus-visible:outline-violet-300"
          >
            {playing ? (
              <Pause className="size-4" aria-hidden="true" />
            ) : (
              <Headphones className="size-4" aria-hidden="true" />
            )}
            {playing
              ? spanish
                ? "Pausar audio"
                : "Pause audio"
              : spanish
                ? "Escuchar pregunta"
                : "Play question"}
          </button>
          {audioError && (
            <p role="status" className="mt-2 text-sm text-amber-200">
              {spanish
                ? "No se pudo reproducir el audio. Inténtalo de nuevo o lee la pregunta arriba."
                : "Audio could not play. Try again or read the question above."}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <Timer className="size-5 text-violet-300" aria-hidden="true" />
            <span role="timer" className="font-mono text-xl font-semibold tabular-nums sm:text-2xl">
              {time}
            </span>
          </div>
          <div className="flex items-center">
            <button
              type="button"
              onClick={toggleTimer}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-violet-200 px-3 text-sm font-semibold text-[#1c102f] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              {endsAt !== null ? (
                <Pause className="size-4" aria-hidden="true" />
              ) : (
                <Play className="size-4" aria-hidden="true" />
              )}
              {timerLabel}
            </button>
            <button
              type="button"
              onClick={resetTimer}
              aria-label={spanish ? "Reiniciar temporizador" : "Reset timer"}
              disabled={endsAt === null && secondsLeft === RESPONSE_SECONDS}
              className="grid size-11 cursor-pointer place-items-center rounded-lg text-zinc-300 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-violet-300 disabled:cursor-default disabled:opacity-35"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </button>
          </div>
          {secondsLeft === 0 && (
            <p role="status" className="w-full text-sm text-violet-200">
              {spanish
                ? "Se acabó el tiempo. Compara tu respuesta con el ejemplo."
                : "Time is up. Compare your answer with the sample."}
            </p>
          )}
        </div>

        <details key={question.id} className="rounded-xl border border-white/10 px-4">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-violet-100 focus-visible:outline-2 focus-visible:outline-violet-300">
            {spanish ? "Ver respuesta de ejemplo" : "See sample answer"}
          </summary>
          <p className="pb-4 text-sm leading-relaxed text-zinc-300">{question.example}</p>
        </details>

        {questionIndex + 1 < questions.length && (
          <button
            type="button"
            onClick={() => selectQuestion(questionIndex + 1)}
            className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-medium text-violet-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-violet-300"
          >
            {spanish ? "Siguiente pregunta" : "Next question"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}

        <div className="rounded-2xl border border-violet-300/25 bg-violet-400/10 p-4 sm:p-5">
          <h3 className="font-display text-lg font-semibold text-white">
            {spanish ? "Recibe comentarios sobre tu respuesta" : "Get feedback on your answer"}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            {spanish
              ? "En Entrevistas de Lingua puedes responder con el micrófono o por escrito. El evaluador revisa el texto de tu respuesta y te sugiere cómo mejorar claridad, gramática y vocabulario."
              : "In Lingua Interviews, answer with your microphone or by typing. The evaluator reviews your answer as text and suggests how to improve its clarity, grammar, and vocabulary."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href={LINGUA_INTERVIEW_URL}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-violet-200 px-4 text-sm font-semibold text-[#1c102f] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              {spanish ? "Abrir evaluador en Lingua" : "Open the Lingua evaluator"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href={`${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME`}
              className="inline-flex min-h-11 items-center text-sm font-medium text-violet-100 underline underline-offset-4"
            >
              {spanish ? "Crear cuenta de prueba" : "Create a trial account"}
            </a>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            {spanish
              ? "La evaluación requiere una cuenta con acceso a Lingua. Si al entrar se abre el panel principal, selecciona Entrevistas."
              : "Evaluation requires an account with Lingua access. If you land on the main workspace after signing in, select Interviews."}
          </p>
        </div>
      </div>
    </section>
  );
}
