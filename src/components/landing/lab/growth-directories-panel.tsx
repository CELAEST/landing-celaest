"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { DIRECTORY_COPY_KIT, SEO_DIRECTORIES } from "./growth-hub-data";

interface GrowthDirectoriesPanelProps {
  submittedMap: Record<string, boolean>;
  onToggleSubmitted: (id: string) => void;
}

export function GrowthDirectoriesPanel({
  submittedMap,
  onToggleSubmitted,
}: GrowthDirectoriesPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const doneCount = SEO_DIRECTORIES.filter((d) => submittedMap[d.id]).length;

  const copyText = async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#08080e] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-purple-300">
            Autoridad SEO · Se hace 1 sola vez
          </p>
          <p className="mt-1 text-sm text-zinc-300">
            Cada directorio enviado suma backlinks de alta autoridad hacia{" "}
            <span className="text-white font-medium">celaest.com/lingua</span>.
          </p>
        </div>
        <span className="font-display text-2xl font-semibold text-white">
          {doneCount} / {SEO_DIRECTORIES.length}
        </span>
      </div>

      {/* 1-Click Copy Master Kit */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#08080e] p-5 space-y-3">
        <h3 className="font-display text-sm font-semibold text-white">
          Textos listos para copiar (1 clic)
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {DIRECTORY_COPY_KIT.map((field) => (
            <button
              key={field.id}
              type="button"
              onClick={() => copyText(field.id, field.value)}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-left hover:border-purple-400/50 transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {field.label}
                </span>
                <span className="block truncate text-xs text-zinc-200 mt-0.5">{field.value}</span>
              </div>
              {copiedId === field.id ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-zinc-400 shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Directory List */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        {SEO_DIRECTORIES.map((dir) => {
          const isDone = Boolean(submittedMap[dir.id]);
          return (
            <div
              key={dir.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                isDone
                  ? "border-emerald-400/30 bg-emerald-500/[0.05]"
                  : "border-white/[0.09] bg-[#08080e]"
              }`}
            >
              <div>
                <h4 className="font-display text-base font-semibold text-white">{dir.name}</h4>
                <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{dir.benefit}</p>
              </div>

              <div className="flex items-center justify-between gap-2">
                <a
                  href={dir.submitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
                >
                  <span>Abrir formulario</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => onToggleSubmitted(dir.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    isDone
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                      : "border border-white/15 text-zinc-300 hover:text-white"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isDone ? "Enviado" : "Marcar enviado"}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
