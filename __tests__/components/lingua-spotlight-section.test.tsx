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
  eyebrowRight: "ENTRA EN 1 CLIC",
  title1: "Tu tutor de inglés IA",
  title2: "con tu tutor IA en vivo.",
  subtitle:
    "Practica entrevistas técnicas, reuniones y pronunciación directo desde tu navegador. Sin tarjeta.",
  specs: ["15 días gratis", "Voz IA 24/7", "Sin descargas"],
  primaryCta: "Probar 15 días gratis",
  emailCta: "o usar correo →",
  detailsCta: "Ver detalles",
  whisperIdle: "“Ready to speak English today?”",
  whisperHover: "“¡Vamos! 15 días gratis sin tarjeta.”",
  whisperClicks: ["“Let’s nail your next interview.”"],
};

const quickModal = {
  eyebrow: "15 DÍAS GRATIS · SIN TARJETA",
  title: "Empieza a practicar en CELAEST Lingua",
  subtitle: "Sin tarjeta · Activación automática al entrar",
  googleButton: "Continuar con Google",
  divider: "o si prefieres correo",
  loginButton: "Ir al login / registro con correo",
  footer: "Luego COP $28.000/mes ($7 USD)",
  closeLabel: "Cerrar ventana",
};

describe("LinguaSpotlightSection", () => {
  it("renders inverted Z-section, smiles on CTA hover, cycles robot expression on click, and opens email modal", () => {
    render(<LinguaSpotlightSection copy={homeCopy} quickModal={quickModal} />);

    expect(screen.getByText("“Ready to speak English today?”")).toBeInTheDocument();

    const googleCta = screen.getByRole("link", { name: "Probar 15 días gratis" });
    expect(googleCta).toHaveAttribute("href", expect.stringContaining("provider=google"));

    fireEvent.mouseEnter(googleCta);
    expect(screen.getByText("“¡Vamos! 15 días gratis sin tarjeta.”")).toBeInTheDocument();
    fireEvent.mouseLeave(googleCta);

    fireEvent.click(screen.getByRole("button", { name: "Interactuar con Lingua AI Coach" }));
    expect(screen.getByText("“Let’s nail your next interview.”")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "o usar correo →" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
