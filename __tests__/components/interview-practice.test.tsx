import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InterviewPractice } from "@/components/solutions/interview-practice";

describe("InterviewPractice", () => {
  it("restarts the countdown and points to the right example when the question changes", () => {
    vi.useFakeTimers();

    try {
      render(
        <InterviewPractice
          locale="es"
          questions={[
            {
              id: "intro",
              title: "Tell me about yourself",
              summary: "Preséntate",
              example: "I work in sales.",
            },
            {
              id: "project",
              title: "Tell me about a problem you solved",
              summary: "Explica el contexto",
              example: "I fixed the checkout.",
            },
          ]}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "Iniciar 60 s" }));
      act(() => vi.advanceTimersByTime(5000));
      expect(screen.getByRole("timer")).toHaveTextContent("0:55");
      fireEvent.click(screen.getByRole("button", { name: "Pausar", exact: true }));
      act(() => vi.advanceTimersByTime(5000));
      expect(screen.getByRole("timer")).toHaveTextContent("0:55");
      fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByRole("timer")).toHaveTextContent("0:54");

      fireEvent.click(screen.getByRole("button", { name: "Siguiente pregunta" }));
      expect(screen.getByRole("timer")).toHaveTextContent("1:00");
      expect(screen.getByRole("button", { name: "Pregunta 2" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(screen.getByText("I fixed the checkout.")).toHaveTextContent("I fixed the checkout.");

      fireEvent.click(screen.getByRole("button", { name: "Iniciar 60 s" }));
      act(() => vi.advanceTimersByTime(60000));
      expect(screen.getByRole("timer")).toHaveTextContent("0:00");
      expect(screen.getByRole("button", { name: "Iniciar 60 s" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });
});
