"use client";
import { useEffect, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, ArrowUpRight, Lightbulb, Pause, Volume2 } from "lucide-react";
import { trackVisitorCtaClick } from "@/lib/visitor-telemetry";

type Question = {
  question: string;
  choices: string[];
  answer: number;
  reason: string;
  hint: string;
  prompt: string;
};
export type InterviewProgress = {
  index: number;
  pick: number | null;
  score: number;
  help: boolean;
};

export function HeroInterview({
  onBack,
  progress,
}: {
  onBack: () => void;
  progress: React.RefObject<InterviewProgress | null>;
}) {
  const t = useTranslations("hero.intent"),
    questions = t.raw("questions") as Question[];
  const [index, setIndex] = useState(() => progress.current?.index ?? 0),
    [pick, setPick] = useState(() => progress.current?.pick ?? null),
    [score, setScore] = useState(() => progress.current?.score ?? 0),
    [help, setHelp] = useState(() => progress.current?.help ?? false),
    [playing, setPlaying] = useState(false),
    [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null),
    focus = useRef<HTMLDivElement>(null);
  const q = questions[index];
  useEffect(() => {
    progress.current = { index, pick, score, help };
  }, [progress, index, pick, score, help]);
  function resetTo(next: number) {
    audio.current?.pause();
    setPlaying(false);
    setFailed(false);
    setPick(null);
    setHelp(false);
    setIndex(next);
    if (next === 0) setScore(0);
    if (next === questions.length) trackVisitorCtaClick("hero_interview_complete");
    focus.current?.focus({ preventScroll: true });
    if (window.scrollY > 0) window.scrollTo(0, 0);
  }
  async function listen() {
    const el = audio.current;
    if (!el) return;
    setFailed(false);
    if (!el.paused) {
      el.pause();
      return;
    }
    try {
      await el.play();
    } catch {
      if (audio.current === el) setFailed(true);
    }
  }
  return (
    <div className="liam-practice" ref={focus} tabIndex={-1}>
      <div className="liam-nav">
        <button type="button" onClick={onBack} className="horizon-back">
          <ArrowLeft size={17} />
          {t("back")}
        </button>
        <button type="button" onClick={() => resetTo(0)}>
          {t("restart")}
        </button>
      </div>
      {!q ? (
        <div className="liam-result" role="status">
          <span className="horizon-kicker">{t("complete")}</span>
          <h2>
            {score} {t("of")} {questions.length}
          </h2>
          <p>{t("continue")}</p>
          <a
            className="liam-next"
            href="https://dashboard.celaest.com/?mode=signup&product=lingua&coupon=WELCOME"
          >
            {t("trial")}
            <ArrowUpRight size={20} />
          </a>
          <small>{t("terms")}</small>
          <a href="https://lingua.celaest.com/interview">
            {t("access")}
            <ArrowUpRight size={16} />
          </a>
        </div>
      ) : (
        <div className="liam-layout">
          <div>
            <div className="liam-meta">
              <span>
                Lingua · {t("question")} {index + 1} {t("of")} {questions.length}
              </span>
              {t("guest")}
            </div>
            <div className="liam-progress">
              {questions.map((x, k) => (
                <i key={x.question} data-active={k <= index} />
              ))}
            </div>
            <h2>
              {t("intro")} <em>{t("accent")}</em>
            </h2>
            <p>{t("explain")}</p>
            <div className="liam-talk">
              <h3 lang="en" aria-live="polite">
                {q.question}
              </h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/lingua-robot.webp" width="720" height="720" alt="Liam" />
              <audio
                key={index}
                ref={audio}
                src={`/audio/interview/question-${index + 1}.mp3`}
                preload="none"
                onPlaying={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
              />
              <button type="button" onClick={listen}>
                {playing ? <Pause size={16} /> : <Volume2 size={16} />}
                {t(playing ? "pause" : "listen")}
              </button>
            </div>
            {failed && <p role="alert">{t("audioFail")}</p>}
          </div>
          <div className="liam-choices">
            <h3>{q.prompt}</h3>
            {pick === null ? (
              <>
                {q.choices.map((choice, j) => (
                  <button
                    key={choice}
                    lang="en"
                    type="button"
                    className="liam-option"
                    onClick={() => {
                      if (j === q.answer) setScore(score + 1);
                      setPick(j);
                      setHelp(false);
                    }}
                  >
                    <span>{j === 0 ? "A" : "B"}</span>
                    {choice}
                  </button>
                ))}
                <button
                  type="button"
                  className="liam-hint"
                  aria-expanded={help}
                  onClick={() => setHelp(!help)}
                >
                  <Lightbulb size={16} />
                  {t(help ? "hide" : "hint")}
                </button>
                {help && <p role="status">{q.hint}</p>}
              </>
            ) : (
              <>
                <div className="liam-feedback" role="status">
                  <b>{t(pick === q.answer ? "correct" : "better")}</b>
                  <p lang="en">{q.choices[q.answer]}</p>
                  <p>{q.reason}</p>
                </div>
                <button type="button" className="liam-next" onClick={() => resetTo(index + 1)}>
                  {t(index + 1 === questions.length ? "result" : "next")}
                  <ArrowRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
