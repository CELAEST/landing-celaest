"use client";

import { useEffect, useState } from "react";

const RESPONSE_SECONDS = 60;

interface InterviewQuestion {
  id: string;
  title: string;
}

interface InterviewPracticeProps {
  questions: InterviewQuestion[];
  locale: string;
}

export function InterviewPractice({ questions, locale }: InterviewPracticeProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(RESPONSE_SECONDS);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [canSpeak, setCanSpeak] = useState(false);
  const question = questions[questionIndex];
  const spanish = locale === "es";

  useEffect(() => {
    setCanSpeak("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    if (endsAt === null) return;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) setEndsAt(null);
    }, 200);

    return () => window.clearInterval(timer);
  }, [endsAt]);

  function selectQuestion(index: number) {
    window.speechSynthesis?.cancel();
    setQuestionIndex(index);
    setEndsAt(null);
    setSecondsLeft(RESPONSE_SECONDS);
  }

  function playQuestion() {
    const utterance = new SpeechSynthesisUtterance(question.title);
    utterance.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return (
    <section
      id="practice"
      aria-labelledby="interview-practice-heading"
      className="mb-10 scroll-mt-24 rounded-2xl border border-[#353040] bg-[#121016] p-5 text-zinc-100 sm:p-7"
    >
      <h2 id="interview-practice-heading" className="text-xl font-semibold">
        {spanish ? "Practica una entrevista en inglés" : "Practice an interview in English"}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-300">
        {spanish
          ? "Elige una pregunta y responde en voz alta durante un minuto. Después, compara tu respuesta con el ejemplo. El ejercicio funciona sin cuenta y sin micrófono."
          : "Choose a question and answer aloud for one minute. Then compare your answer with the example. No account or microphone is needed."}
      </p>

      <div className="mt-5 flex flex-wrap gap-2" aria-label={spanish ? "Preguntas" : "Questions"}>
        {questions.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => selectQuestion(index)}
            aria-pressed={index === questionIndex}
            className="rounded-full border border-zinc-600 px-4 py-2 text-sm aria-pressed:border-violet-300 aria-pressed:bg-violet-300 aria-pressed:text-zinc-950"
          >
            {spanish ? "Pregunta" : "Question"} {index + 1}
          </button>
        ))}
      </div>

      <p className="my-4 text-xl font-medium" lang="en" aria-live="polite">
        {question.title}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {canSpeak && (
          <button type="button" onClick={playQuestion} className="text-sm underline underline-offset-4">
            {spanish ? "Escuchar pregunta" : "Play question"}
          </button>
        )}
        <button
          type="button"
          disabled={endsAt !== null}
          onClick={() => {
            setSecondsLeft(RESPONSE_SECONDS);
            setEndsAt(Date.now() + RESPONSE_SECONDS * 1000);
          }}
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-zinc-950 disabled:opacity-60"
        >
          {secondsLeft === 0
            ? spanish ? "Repetir 60 segundos" : "Try another 60 seconds"
            : spanish ? "Iniciar 60 segundos" : "Start 60 seconds"}
        </button>
        <span role="timer" className="text-sm tabular-nums text-zinc-300">
          {secondsLeft === 60 ? "1:00" : `0:${String(secondsLeft).padStart(2, "0")}`}
        </span>
        <a href={`#${question.id}`} className="text-sm underline underline-offset-4">
          {spanish ? "Ver respuesta de ejemplo" : "See sample answer"}
        </a>
      </div>
      <span className="sr-only" role="status">
        {secondsLeft === 0 && (spanish ? "Se acabó el tiempo." : "Time is up.")}
      </span>
    </section>
  );
}
