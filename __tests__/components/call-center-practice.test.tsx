import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CallCenterPractice } from "@/components/solutions/call-center-practice";

describe("CallCenterPractice", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("gtag", vi.fn());
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {configurable:true, value: vi.fn()});
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    localStorage.removeItem("celaest_cookie_consent");
  });
  it.each(Array.from({length:27}, (_, n) => n))("scores path %i and resets", n => {
    render(<CallCenterPractice locale="es" />);
    const choices = [Math.floor(n/9), Math.floor(n/3)%3, n%3];
    choices.forEach((choice,i) => {
      const options=screen.getAllByRole("button");
      fireEvent.click(options[choice]);
      expect(options[choice]).toBeDisabled();
      if(i<2) fireEvent.click(screen.getByText("Siguiente turno"));
    });
    const score=choices.filter((v,i)=>v===[1,0,2][i]).length;
    expect(screen.getByText(`Aciertos · ${score} / 3`)).toBeTruthy();
    expect(screen.getByText("Probar Lingua 15 días gratis").getAttribute("href")).toContain("mode=signup&product=lingua");
    expect(Reflect.get(window, "gtag")).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByText("Repetir llamada"));
    expect(screen.getAllByRole("button")).toHaveLength(3);
    expect(screen.queryByText(/Aciertos/)).toBeNull();
  });
  it("respects essential-only consent", () => {
    localStorage.setItem("celaest_cookie_consent","essential");
    render(<CallCenterPractice locale="en" />);
    fireEvent.click(screen.getAllByRole("button")[1]);
    expect(screen.getByText("Good choice")).toBeTruthy();
    expect(Reflect.get(window, "gtag")).not.toHaveBeenCalled();
  });
});
