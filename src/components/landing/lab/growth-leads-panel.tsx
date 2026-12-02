"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, RefreshCw, X } from "lucide-react";
import { formatRelativeAge, type GrowthLead, type LeadStatus } from "./growth-hub-data";

interface GrowthLeadsPanelProps {
  leads: GrowthLead[];
  statuses: Record<string, LeadStatus>;
  isLoading: boolean;
  lastUpdated: string | null;
  onRefresh: () => void;
  onSetStatus: (id: string, status: LeadStatus) => void;
}

export function GrowthLeadsPanel({
  leads,
  statuses,
  isLoading,
  lastUpdated,
  onRefresh,
  onSetStatus,
}: GrowthLeadsPanelProps) {
  const [filter, setFilter] = useState<LeadStatus>("pending");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const getStatus = (id: string): LeadStatus => statuses[id] ?? "pending";
  const counts = {
    pending: leads.filter((l) => getStatus(l.id) === "pending").length,
    replied: leads.filter((l) => getStatus(l.id) === "replied").length,
    skipped: leads.filter((l) => getStatus(l.id) === "skipped").length,
  };
  const visible = leads.filter((l) => getStatus(l.id) === filter);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["pending", "Pendientes"],
              ["replied", "Respondidos"],
              ["skipped", "Descartados"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                filter === key
                  ? "bg-white text-zinc-950"
                  : "border border-white/10 text-zinc-400 hover:text-white"
              }`}
            >
              {label} ({counts[key]})
            </button>
          ))}
          <span className="ml-1 rounded-full border border-amber-400/20 bg-amber-400/5 px-3 py-1 text-[11px] text-amber-200/80">
            Máx. 1–2 respuestas por comunidad al día para evitar spam
          </span>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="font-mono text-[11px] text-zinc-500">Actualizado: {lastUpdated}</span>
          )}
          <button
            type="button"
            disabled={isLoading}
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-full bg-purple-500 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-400 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>{isLoading ? "Buscando..." : "Buscar leads ahora"}</span>
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#09090f] p-8 text-center">
          <p className="text-sm text-zinc-300">
            {leads.length === 0
              ? "Haz clic en 'Buscar leads ahora' para escanear Reddit en vivo."
              : "No hay hilos en esta pestaña."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((lead) => (
            <article
              key={lead.id}
              className="rounded-2xl border border-white/[0.09] bg-[#08080e] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] text-purple-300 uppercase tracking-wider">
                    r/{lead.subreddit} · {formatRelativeAge(lead.createdUtc)} · {lead.numComments}{" "}
                    comentarios
                  </span>
                  <h3 className="mt-1 font-display text-base sm:text-lg font-semibold text-white">
                    {lead.title}
                  </h3>
                </div>

                <a
                  href={lead.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-purple-400/60 hover:text-white transition-colors shrink-0"
                >
                  <span>Abrir en Reddit</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {lead.snippet && (
                <p className="text-xs text-zinc-400 leading-relaxed">{lead.snippet}</p>
              )}

              <textarea
                rows={4}
                aria-label={`Respuesta sugerida para ${lead.title}`}
                value={drafts[lead.id] ?? lead.suggestedReply}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))}
                className="w-full rounded-xl border border-white/[0.08] bg-black/40 p-3.5 text-xs text-zinc-200 leading-relaxed focus:border-purple-400/60 focus:outline-none resize-y"
              />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleCopy(lead.id, drafts[lead.id] ?? lead.suggestedReply)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  {copiedId === lead.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === lead.id ? "¡Copiado!" : "Copiar respuesta"}</span>
                </button>

                {getStatus(lead.id) !== "replied" && (
                  <button
                    type="button"
                    onClick={() => onSetStatus(lead.id, "replied")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Marcar respondido</span>
                  </button>
                )}

                {getStatus(lead.id) !== "skipped" && (
                  <button
                    type="button"
                    onClick={() => onSetStatus(lead.id, "skipped")}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Descartar</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
