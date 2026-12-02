"use client";

import React from "react";
import { Check, Clock } from "lucide-react";
import { DAILY_ROUTINE_ITEMS } from "./growth-hub-data";

interface GrowthRoutinePanelProps {
  todayKey: string;
  doneMap: Record<string, boolean>;
  onToggleTask: (id: string) => void;
}

export function GrowthRoutinePanel({ todayKey, doneMap, onToggleTask }: GrowthRoutinePanelProps) {
  const completed = DAILY_ROUTINE_ITEMS.filter((t) => doneMap[t.id]).length;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/[0.08] bg-[#08080e] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-purple-300">
            Rutina diaria · {todayKey}
          </span>
          <h3 className="mt-1 font-display text-lg font-semibold text-white">
            15 minutos al día para traer clientes reales
          </h3>
        </div>
        <span className="font-display text-2xl font-semibold text-white">
          {completed} / {DAILY_ROUTINE_ITEMS.length}
        </span>
      </div>

      <div className="space-y-3">
        {DAILY_ROUTINE_ITEMS.map((task) => {
          const isDone = Boolean(doneMap[task.id]);
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => onToggleTask(task.id)}
              className={`w-full text-left rounded-2xl border p-5 flex items-start gap-4 transition-colors cursor-pointer ${
                isDone
                  ? "border-emerald-400/30 bg-emerald-500/[0.05]"
                  : "border-white/[0.09] bg-[#08080e] hover:border-purple-400/40"
              }`}
            >
              <span
                className={`mt-0.5 h-6 w-6 rounded-full flex items-center justify-center shrink-0 border ${
                  isDone
                    ? "bg-emerald-500 border-emerald-400 text-zinc-950"
                    : "border-white/25 text-transparent"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-display text-base font-semibold ${
                      isDone ? "line-through text-zinc-400" : "text-white"
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 shrink-0">
                    <Clock className="w-3 h-3" />
                    {task.duration}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{task.detail}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
