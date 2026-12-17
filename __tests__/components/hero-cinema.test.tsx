import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import esMessages from "../../src/i18n/messages/es.json";
import enMessages from "../../src/i18n/messages/en.json";
import { HeroSection } from "../../src/components/landing/hero-section";

vi.mock("next-intl", () => ({
  useLocale: () => "es",
  useTranslations: () => {
    const fn = (key: string) => (esMessages.hero.intent as Record<string, unknown>)[key] as string;
    fn.raw = (key: string) => (esMessages.hero.intent as Record<string, unknown>)[key];
    return fn;
  },
}));

describe("HeroSection & Editorial Cinema Video Stage", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/es");
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("min-width: 768px"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    Object.defineProperty(window, "IntersectionObserver", {
      writable: true,
      value: class MockIntersectionObserver {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    });
  });

  it("preserves the original desktop hero without mobile controls", () => {
    const { container } = render(<HeroSection />);
    expect(container.querySelector(".intent-art-index")).toBeInTheDocument();
    expect(container.querySelector(".horizon-go")).toBeNull();
    expect(container.querySelector(".intent-description")).toHaveTextContent(
      esMessages.hero.intent.description,
    );
  });

  it("opens the task picker instead of the video and keeps Excel unavailable", () => {
    const match = window.matchMedia;
    window.matchMedia = (query) => ({
      ...match(query),
      matches: query.includes("max-width: 760px"),
    });
    const { container } = render(<HeroSection />);
    fireEvent.click(screen.getByRole("button", { name: "Explorar soluciones" }));
    const paths = container.querySelectorAll(".vuelo-paths > *");
    expect(paths).toHaveLength(3);
    expect(paths[0]).toHaveTextContent("Practicar inglés");
    expect(paths[1]).toHaveAttribute("href", "/es/solutions/ai-mesh");
    expect(paths[2]).toBeDisabled();
    expect(paths[2]).toHaveTextContent("Próximamente en la tienda");
    fireEvent.click(paths[0]);
    expect(screen.getByText("Tell me about yourself.")).toBeVisible();
    for (const answer of [0, 1, 0]) {
      fireEvent.click(container.querySelectorAll(".liam-option")[answer]);
      fireEvent.click(container.querySelector(".liam-next")!);
    }
    expect(screen.getByText(/3 de 3/)).toBeVisible();
    expect(container.querySelector('a[href*="coupon=WELCOME"]')).toBeTruthy();
  });

  it("keeps interview progress across rotations but starts fresh after exiting", () => {
    const match = window.matchMedia;
    const media = Object.assign(new EventTarget(), { matches: true });
    window.matchMedia = (query) =>
      query.includes("max-width: 760px") ? (media as MediaQueryList) : match(query);
    window.history.replaceState(null, "", "/es#lingua-demo");
    const { container } = render(<HeroSection />);
    const rotate = () => {
      media.matches = false;
      act(() => {
        media.dispatchEvent(new Event("change"));
      });
      expect(container.querySelector(".intent-art-index")).toBeInTheDocument();
      media.matches = true;
      act(() => {
        media.dispatchEvent(new Event("change"));
      });
    };
    const click = (selector: string) => fireEvent.click(container.querySelector(selector)!);
    const { questions, correct } = esMessages.hero.intent;
    click(".liam-option");
    click(".liam-next");
    click(".liam-hint");
    rotate();
    expect(container.querySelector(".liam-talk")).toHaveTextContent(questions[1].question);
    expect(screen.getByRole("status")).toHaveTextContent(questions[1].hint);
    click(".liam-option:nth-of-type(2)");
    rotate();
    expect(screen.getByRole("status")).toHaveTextContent(correct);
    click(".liam-next");
    click(".liam-option");
    click(".liam-next");
    expect(screen.getByRole("status")).toHaveTextContent("3 de 3");
    click(".liam-nav .horizon-back");
    click(".vuelo-paths > button");
    expect(container.querySelector(".liam-talk")).toHaveTextContent(questions[0].question);
    expect(container.querySelector(".liam-hint")).toHaveAttribute("aria-expanded", "false");
  });

  it("maintains compact hero descriptions and bilingual ES/EN cinema parity", () => {
    expect(esMessages.hero.intent.description.length).toBeLessThanOrEqual(135);
    expect(enMessages.hero.intent.description.length).toBeLessThanOrEqual(135);
    expect(esMessages.hero.intent.cta).toBe("¿CÓMO FUNCIONA?");
    expect(enMessages.hero.intent.cta).toBe("HOW IT WORKS?");

    const esCinemaKeys = Object.keys(esMessages.hero.intent.cinema).sort();
    const enCinemaKeys = Object.keys(enMessages.hero.intent.cinema).sort();
    expect(esCinemaKeys).toEqual(enCinemaKeys);
  });

  it("opens Editorial Cinema stage on click with preload='metadata', toggles playback/mute, and closes on Escape", () => {
    let pausedState = true;
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      pausedState = false;
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      pausedState = true;
      this.dispatchEvent(new Event("pause"));
    });

    const { container } = render(<HeroSection />);

    const ctaBtn = screen.getByRole("button", {
      name: esMessages.hero.intent.ctaAria,
    });
    expect(ctaBtn).toHaveTextContent("¿CÓMO FUNCIONA?");

    const video = container.querySelector("video") as HTMLVideoElement;
    expect(video).toBeTruthy();
    Object.defineProperty(video, "paused", {
      configurable: true,
      get: () => pausedState,
    });
    expect(video.getAttribute("preload")).toBe("metadata");
    expect(video.hasAttribute("playsinline") || video.playsInline).toBe(true);
    expect(container.querySelector(".intent-hero")).not.toHaveClass("is-cinema");

    fireEvent.click(ctaBtn);
    expect(container.querySelector(".intent-hero")).toHaveClass("is-cinema");
    expect(playSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: esMessages.hero.intent.cinema.muteAria }));
    expect(video.muted).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: esMessages.hero.intent.cinema.pauseAria }));
    expect(pauseSpy).toHaveBeenCalled();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(container.querySelector(".intent-hero")).not.toHaveClass("is-cinema");

    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });
});
