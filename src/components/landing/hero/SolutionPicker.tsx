"use client";
import { useRef, useEffect, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Clock3,
  Sheet,
  Blend,
} from "lucide-react";
import { trackVisitorCtaClick } from "@/lib/visitor-telemetry";

const limit = (v: number) => Math.max(0, Math.min(1, v));
// Sample the real mark once, then converge along curved paths without a continuous render loop.
function ParticleMark() {
  const t = useTranslations("hero.intent");
  const canvas = useRef<HTMLCanvasElement>(null),
    image = useRef<HTMLImageElement>(null),
    request = useRef(0);
  const play = useCallback((replay: boolean) => {
    const cv = canvas.current,
      logo = image.current;
    if (!cv || !logo || !logo.naturalWidth) return;
    cancelAnimationFrame(request.current);
    const ctx = cv.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      logo.style.opacity = "1";
      return;
    }
    const w = (cv.width = Math.min(1050, Math.round(cv.clientWidth * 2))),
      h = (cv.height = Math.round((w * cv.clientHeight) / Math.max(cv.clientWidth, 1)));
    if (!w || !h) {
      logo.style.opacity = "1";
      return;
    }
    const scale = Math.min(w / logo.naturalWidth, h / logo.naturalHeight),
      dw = scale * logo.naturalWidth,
      dh = scale * logo.naturalHeight;
    ctx.drawImage(logo, (w - dw) / 2, (h - dh) / 2, dw, dh);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    ctx.clearRect(0, 0, w, h);
    const dots: number[][] = [];
    for (let y = 1; y < h; y += 3)
      for (let x = 2; x < w; x += 3) {
        const i = 4 * (y * w + x),
          blue = pixels[i + 2];
        if (blue < 52 || Math.random() > 0.25 + (0.7 * pixels[i]) / 255) continue;
        const dx = x - w / 2,
          dy = y - h / 2,
          angle = Math.random() * 2 * Math.PI,
          r = 85 + Math.random() * w * 0.46;
        dots.push([
          x,
          y,
          Math.cos(angle) * r + dx * 0.32,
          Math.sin(angle) * r * 0.74 + dy * 0.4,
          (Math.random() - 0.5) * 218,
          Math.random() * 0.17 + (Math.abs(dx) / w) * 0.25,
          Math.random() * 2.7 + 0.75,
          blue > 224 ? 2 : blue > 140 ? 1 : 0,
        ]);
      }
    const start = performance.now(),
      colors = ["#8761e4", "#c5a6ff", "#f5ecff"];
    function draw(now: number) {
      if (!ctx || !logo) return;
      const u = limit((now - start) / (replay ? 1540 : 1360));
      const p = replay ? (u < 0.25 ? 1 - Math.sin(u * 2 * Math.PI) : (u - 0.25) / 0.75) : u;
      const fade = limit((p - 0.5) * 2.7);
      logo.style.opacity = String(fade * fade * (3 - 2 * fade));
      ctx.clearRect(0, 0, w, h);
      if (u === 1) {
        logo.style.opacity = "1";
        return;
      }
      const visibility = Math.min(1, p * 7) * Math.min(1, (1 - p) * 4);
      for (const [x, y, dx, dy, arc, delay, size, tone] of dots) {
        const d = 1 - limit((p - delay) / 0.75),
          curve = Math.sin(d * Math.PI) * arc;
        ctx.fillStyle = colors[tone];
        ctx.globalAlpha = visibility * (0.5 + tone * 0.21);
        ctx.fillRect(x + dx * d * d + curve, y + dy * d * d + curve * 0.36, size, size);
      }
      ctx.globalAlpha = 1;
      request.current = requestAnimationFrame(draw);
    }
    draw(start);
  }, []);
  useEffect(() => () => cancelAnimationFrame(request.current), []);
  return (
    <button
      className="vuelo-mark"
      type="button"
      aria-label={t("replay")}
      onClick={() => play(true)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={image}
        src="/images/celaest-vuelo.webp"
        alt=""
        width={1220}
        height={688}
        onLoad={() => play(false)}
      />
      <canvas ref={canvas} aria-hidden="true" />
    </button>
  );
}
export function SolutionPicker({
  onBack,
  onPractice,
}: {
  onBack: () => void;
  onPractice: () => void;
}) {
  const t = useTranslations("hero.intent"),
    locale = useLocale();
  return (
    <div className="vuelo-panel">
      <div className="vuelo-heading">
        <button type="button" className="horizon-back" onClick={onBack}>
          <ArrowLeft size={17} />
          {t("backHome")}
        </button>
        <p className="horizon-kicker">{t("picker")}</p>
        <h2>
          {t("ask")}
          <strong>
            {t("verb")} <span>{t("today")}</span>
          </strong>
        </h2>
      </div>
      <ParticleMark />
      <nav className="vuelo-paths" aria-label={t("explore")}>
        <button type="button" onClick={onPractice}>
          <AudioLines />
          <span>
            <strong>{t("practice")}</strong>
            <small>{t("practiceHint")}</small>
          </span>
          <ArrowRight />
        </button>
        <a
          href={`/${locale}/solutions/ai-mesh`}
          onClick={() => trackVisitorCtaClick("hero_ai_mesh")}
        >
          <Blend />
          <span>
            <strong>{t("compare")}</strong>
            <small>{t("compareHint")}</small>
          </span>
          <ArrowUpRight />
        </a>
        <button type="button" disabled>
          <Sheet />
          <span>
            <strong>{t("excel")}</strong>
            <small>{t("soon")}</small>
          </span>
          <Clock3 />
        </button>
      </nav>
    </div>
  );
}
