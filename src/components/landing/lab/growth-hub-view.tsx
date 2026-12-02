"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  DAILY_ROUTINE_ITEMS,
  SEO_DIRECTORIES,
  fetchLiveRedditLeads,
  type GrowthLead,
  type LeadStatus,
} from "./growth-hub-data";
import { GrowthLeadsPanel } from "./growth-leads-panel";
import { GrowthDirectoriesPanel } from "./growth-directories-panel";
import { GrowthRoutinePanel } from "./growth-routine-panel";

type HubTab = "leads" | "directories" | "routine";

const KEYS = {
  leads: "celaest_growth_leads_v1",
  statuses: "celaest_growth_statuses_v1",
  updated: "celaest_growth_updated_v1",
  dirs: "celaest_growth_dirs_v1",
  routine: "celaest_growth_routine_v1",
};

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

/** Clean visual Growth Control Center organizing daily Reddit leads, SEO directories, and 15-min habit. */
export function GrowthHubView() {
  const todayKey = getTodayKey();
  const [tab, setTab] = useState<HubTab>("leads");
  const [leads, setLeads] = useState<GrowthLead[]>([]);
  const [statuses, setStatuses] = useState<Record<string, LeadStatus>>({});
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dirMap, setDirMap] = useState<Record<string, boolean>>({});
  const [routineMap, setRoutineMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const savedLeads = localStorage.getItem(KEYS.leads);
      if (savedLeads) setLeads(JSON.parse(savedLeads) as GrowthLead[]);
      const savedStatuses = localStorage.getItem(KEYS.statuses);
      if (savedStatuses) setStatuses(JSON.parse(savedStatuses) as Record<string, LeadStatus>);
      setLastUpdated(localStorage.getItem(KEYS.updated));
      const savedDirs = localStorage.getItem(KEYS.dirs);
      if (savedDirs) setDirMap(JSON.parse(savedDirs) as Record<string, boolean>);
      const savedRoutine = localStorage.getItem(`${KEYS.routine}_${todayKey}`);
      if (savedRoutine) setRoutineMap(JSON.parse(savedRoutine) as Record<string, boolean>);
    } catch {
      /* ignore corrupted local storage */
    }
  }, [todayKey]);

  const handleRefreshLeads = async () => {
    setIsLoading(true);
    try {
      const fresh = await fetchLiveRedditLeads();
      if (fresh.length > 0) {
        setLeads(fresh);
        localStorage.setItem(KEYS.leads, JSON.stringify(fresh));
      }
      const stamp = new Date().toLocaleTimeString("es-CO", {
        hour: "2-digit",
        minute: "2-digit",
      });
      setLastUpdated(stamp);
      localStorage.setItem(KEYS.updated, stamp);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetStatus = (id: string, status: LeadStatus) => {
    const next = { ...statuses, [id]: status };
    setStatuses(next);
    localStorage.setItem(KEYS.statuses, JSON.stringify(next));
  };

  const handleToggleDir = (id: string) => {
    const next = { ...dirMap, [id]: !dirMap[id] };
    setDirMap(next);
    localStorage.setItem(KEYS.dirs, JSON.stringify(next));
  };

  const handleToggleTask = (id: string) => {
    const next = { ...routineMap, [id]: !routineMap[id] };
    setRoutineMap(next);
    localStorage.setItem(`${KEYS.routine}_${todayKey}`, JSON.stringify(next));
  };

  const pendingCount = leads.filter((l) => (statuses[l.id] ?? "pending") === "pending").length;
  const repliedCount = leads.filter((l) => statuses[l.id] === "replied").length;
  const dirsDone = SEO_DIRECTORIES.filter((d) => dirMap[d.id]).length;
  const routineDone = DAILY_ROUTINE_ITEMS.filter((t) => routineMap[t.id]).length;

  return (
    <div className="min-h-screen bg-[#020202] text-[#f8f7fb]">
      <header className="border-b border-white/[0.08] bg-[#050508]">
        <div className="mx-auto max-w-5xl px-6 py-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/es"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a CELAEST</span>
            </Link>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-purple-300">
              CELAEST Lingua · Growth Hub
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ["Leads pendientes", String(pendingCount)],
              ["Respondidos", String(repliedCount)],
              ["Directorios SEO", `${dirsDone} / ${SEO_DIRECTORIES.length}`],
              ["Rutina de hoy", `${routineDone} / ${DAILY_ROUTINE_ITEMS.length}`],
            ].map(([label, val]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/[0.08] bg-[#0a0a10] px-4 py-3"
              >
                <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {label}
                </span>
                <span className="mt-1 block font-display text-xl font-semibold text-white">
                  {val}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["leads", "1. Radar Reddit"],
                ["directories", "2. Directorios SEO"],
                ["routine", "3. Rutina 15 min"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  tab === key
                    ? "bg-white text-zinc-950"
                    : "border border-white/15 text-zinc-300 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {tab === "leads" && (
          <GrowthLeadsPanel
            leads={leads}
            statuses={statuses}
            isLoading={isLoading}
            lastUpdated={lastUpdated}
            onRefresh={handleRefreshLeads}
            onSetStatus={handleSetStatus}
          />
        )}
        {tab === "directories" && (
          <GrowthDirectoriesPanel submittedMap={dirMap} onToggleSubmitted={handleToggleDir} />
        )}
        {tab === "routine" && (
          <GrowthRoutinePanel
            todayKey={todayKey}
            doneMap={routineMap}
            onToggleTask={handleToggleTask}
          />
        )}
      </main>
    </div>
  );
}
