import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  LinguaQuickStartProvider,
  LinguaQuickStartTrigger,
} from "@/components/solutions/lingua-quick-start-modal";

const copy = {
  eyebrow: "15 DÍAS GRATIS · SIN TARJETA",
  title: "Empieza a practicar en CELAEST Lingua",
  subtitle:
    "Inicia sesión en 1 clic con Google para activar tus 15 días gratis automáticamente y entrar directo.",
  googleButton: "Continuar con Google",
  divider: "o si prefieres correo",
  loginButton: "Ir al login / registro con correo",
  footer: "Luego COP $28.000/mes ($7 USD) · Cancela cuando quieras",
  closeLabel: "Cerrar ventana",
};

describe("LinguaQuickStartModal", () => {
  it("opens compact Google + fallback login modal on click and closes on Escape", () => {
    render(
      <LinguaQuickStartProvider
        copy={copy}
        googleHref="https://dashboard.celaest.com/?mode=signup&product=lingua&coupon=WELCOME&provider=google"
        loginHref="https://dashboard.celaest.com/?mode=signup&product=lingua&coupon=WELCOME"
      >
        <LinguaQuickStartTrigger>Probar 15 días gratis ahora</LinguaQuickStartTrigger>
      </LinguaQuickStartProvider>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Probar 15 días gratis ahora" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    const googleLink = screen.getByRole("link", { name: "Continuar con Google" });
    expect(googleLink).toHaveAttribute(
      "href",
      "https://dashboard.celaest.com/?mode=signup&product=lingua&coupon=WELCOME&provider=google",
    );
    const emailLink = screen.getByRole("link", {
      name: "Ir al login / registro con correo",
    });
    expect(emailLink).toHaveAttribute(
      "href",
      "https://dashboard.celaest.com/?mode=signup&product=lingua&coupon=WELCOME",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
