import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { GrowthHubView } from "@/components/landing/lab/growth-hub-view";
import * as hubData from "@/components/landing/lab/growth-hub-data";

describe("GrowthHubView", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("loads live Reddit leads, marks a lead replied, switches tabs, and tracks directories and routine", async () => {
    vi.spyOn(hubData, "fetchLiveRedditLeads").mockResolvedValue([
      {
        id: "post-1",
        subreddit: "Colombia",
        title: "Tengo entrevista en inglés mañana",
        snippet: "Me pongo nervioso al hablar.",
        url: "https://www.reddit.com/r/Colombia/comments/abc/test",
        createdUtc: Math.floor(Date.now() / 1000) - 3600,
        numComments: 4,
        suggestedReply: "Tip útil + https://celaest.com/lingua",
      },
    ]);

    render(<GrowthHubView />);

    fireEvent.click(screen.getByRole("button", { name: /Buscar leads ahora/i }));

    await waitFor(() => {
      expect(screen.getByText("Tengo entrevista en inglés mañana")).toBeInTheDocument();
    });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const textarea = screen.getByLabelText(
      /Respuesta sugerida para Tengo entrevista en inglés mañana/i,
    );
    fireEvent.change(textarea, { target: { value: "Respuesta personalizada" } });
    fireEvent.click(screen.getByRole("button", { name: /Copiar respuesta/i }));
    expect(writeText).toHaveBeenCalledWith("Respuesta personalizada");

    fireEvent.click(screen.getByRole("button", { name: /Marcar respondido/i }));
    expect(screen.getByText(/Respondidos \(1\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /2\. Directorios SEO/i }));
    expect(screen.getByText("AlternativeTo")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /Marcar enviado/i })[0]);
    expect(screen.getAllByText("1 / 6").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: /3\. Rutina 15 min/i }));
    expect(screen.getByText(/Responder 3 hilos calientes en Reddit/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Responder 3 hilos calientes en Reddit/i }));
    expect(screen.getAllByText("1 / 3").length).toBeGreaterThanOrEqual(1);
  });

  it("diversifies leads by capping at 2 per subreddit and interleaving round-robin", () => {
    const sample: hubData.GrowthLead[] = [
      {
        id: "e1",
        subreddit: "EnglishLearning",
        title: "E1",
        snippet: "",
        url: "u",
        createdUtc: 100,
        numComments: 0,
        suggestedReply: "",
      },
      {
        id: "e2",
        subreddit: "EnglishLearning",
        title: "E2",
        snippet: "",
        url: "u",
        createdUtc: 99,
        numComments: 0,
        suggestedReply: "",
      },
      {
        id: "e3",
        subreddit: "EnglishLearning",
        title: "E3",
        snippet: "",
        url: "u",
        createdUtc: 98,
        numComments: 0,
        suggestedReply: "",
      },
      {
        id: "c1",
        subreddit: "Colombia",
        title: "C1",
        snippet: "",
        url: "u",
        createdUtc: 90,
        numComments: 0,
        suggestedReply: "",
      },
      {
        id: "c2",
        subreddit: "Colombia",
        title: "C2",
        snippet: "",
        url: "u",
        createdUtc: 89,
        numComments: 0,
        suggestedReply: "",
      },
      {
        id: "d1",
        subreddit: "devcolombia",
        title: "D1",
        snippet: "",
        url: "u",
        createdUtc: 80,
        numComments: 0,
        suggestedReply: "",
      },
    ];

    const result = hubData.diversifyLeads(sample);
    expect(result.map((r) => r.id)).toEqual(["e1", "c1", "d1", "e2", "c2"]);
  });
});
