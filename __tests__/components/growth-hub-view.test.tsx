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
});
