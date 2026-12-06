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
            { id: "intro", title: "Tell me about yourself" },
            { id: "project", title: "Tell me about a problem you solved" },
          ]}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "Iniciar 60 segundos" }));
      act(() => vi.advanceTimersByTime(5000));
      expect(screen.getByRole("timer")).toHaveTextContent("0:55");

      fireEvent.click(screen.getByRole("button", { name: "Pregunta 2" }));
      expect(screen.getByRole("timer")).toHaveTextContent("1:00");
      expect(screen.getByRole("link", { name: "Ver respuesta de ejemplo" })).toHaveAttribute(
        "href",
        "#project",
      );

      fireEvent.click(screen.getByRole("button", { name: "Iniciar 60 segundos" }));
      act(() => vi.advanceTimersByTime(60000));
      expect(screen.getByRole("timer")).toHaveTextContent("0:00");
      expect(screen.getByRole("button", { name: "Repetir 60 segundos" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });
});
