import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  LinguaSpotlightSection,
  type LinguaHomeCopy,
} from "@/components/landing/lingua-spotlight-section";

vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

const homeCopy: LinguaHomeCopy = {
  eyebrowLeft: "CELAEST LINGUA",
  eyebrowRight: "15 DÍAS GRATIS",
  title1: "Habla inglés real",
  title2: "con tu tutor IA en vivo.",
  subtitle:
    "Practica entrevistas técnicas, reuniones y pronunciación directo desde tu navegador. Sin tarjeta.",
  specs: ["15 días gratis", "Voz IA 24/7", "Sin descargas"],
  primaryCta: "Probar 15 días gratis",
  detailsCta: "Ver página completa →",
  whisperIdle: "“Ready to speak English today?”",
  whisperHover: "“¡Vamos! 15 días gratis sin tarjeta.”",
  whisperClicks: ["“Let’s nail your next interview.”"],
};

describe("LinguaSpotlightSection", () => {
  it("renders inverted Z-section without email clutter, smiles on CTA hover, and cycles robot expression on click", () => {
    render(<LinguaSpotlightSection copy={homeCopy} />);

    expect(screen.getByText("“Ready to speak English today?”")).toBeInTheDocument();
    expect(screen.queryByText(/usar correo/i)).not.toBeInTheDocument();

    const googleCta = screen.getByRole("link", { name: "Probar 15 días gratis" });
    expect(googleCta).toHaveAttribute("href", expect.stringContaining("provider=google"));

    fireEvent.mouseEnter(googleCta);
    expect(screen.getByText("“¡Vamos! 15 días gratis sin tarjeta.”")).toBeInTheDocument();
    fireEvent.mouseLeave(googleCta);

    fireEvent.click(screen.getByRole("button", { name: "Interactuar con Lingua AI Coach" }));
    expect(screen.getByText("“Let’s nail your next interview.”")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Ver página completa →" })).toHaveAttribute(
      "href",
      "/solutions/lingua",
    );
  });
});
