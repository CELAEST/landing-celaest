"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Sparkles } from "lucide-react";
import { DASHBOARD_URL } from "@/lib/constants";
import "@/components/solutions/solutions-editorial.css";
import { LinguaLabModal } from "./lingua-lab-modal";
import { LinguaHomeOption1A, LinguaHomeOption1B, LinguaHomeOption1C } from "./lingua-home-variants";

type HomeLabOptionId = "1a" | "1b" | "1c";

const OPTIONS: Array<{ id: HomeLabOptionId; label: string }> = [
  { id: "1a", label: "1A · Z-Editorial Interactivo" },
  { id: "1b", label: "1B · Z-Editorial + Google 1-Clic" },
  { id: "1c", label: "1C · Z-Editorial + Práctica Viva" },
];

/** Design Lab preview for inverted (Robot-Left, Copy-Right) Lingua homepage section below Hero. */
export function LinguaHomeLabShowcase() {
  const [selected, setSelected] = useState<HomeLabOptionId>("1a");
  const [modalOpen, setModalOpen] = useState(false);

  const googleHref = `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME&provider=google`;
  const loginHref = `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME`;

  return (
    <div className="min-h-screen bg-[#020202] text-[#f8f7fb] flex flex-col">
      <div className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#020202]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[85rem] px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              href="/es"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ver landing actual</span>
            </Link>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-purple-300">
              Home Section Lab
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelected(opt.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
                  selected === opt.id
                    ? "bg-white text-zinc-950 font-semibold"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-500/10 px-4 py-1.5 text-xs font-medium text-purple-200 hover:bg-purple-500/20 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Probar modal</span>
          </button>
        </div>
      </div>

      {/* Z-Pattern Flow Reference: Hero (Right Robot) -> Lingua (Left Robot) -> Cerebro (Right Art) */}
      <div className="mx-auto max-w-[85rem] w-full px-6 sm:px-10 pt-6 pb-2 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
        <ArrowDown className="w-3.5 h-3.5 text-purple-400" />
        <span>Flujo en Z: Hero (Robot Der) → Lingua (Robot Izq) → Cerebro (Der)</span>
      </div>

      <main className="flex-1 flex flex-col justify-center pb-12">
        {selected === "1a" && (
          <LinguaHomeOption1A
            onOpenModal={() => setModalOpen(true)}
            googleHref={googleHref}
            loginHref={loginHref}
          />
        )}
        {selected === "1b" && (
          <LinguaHomeOption1B
            onOpenModal={() => setModalOpen(true)}
            googleHref={googleHref}
            loginHref={loginHref}
          />
        )}
        {selected === "1c" && (
          <LinguaHomeOption1C
            onOpenModal={() => setModalOpen(true)}
            googleHref={googleHref}
            loginHref={loginHref}
          />
        )}
      </main>

      <LinguaLabModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        googleHref={googleHref}
        loginHref={loginHref}
      />
    </div>
  );
}
