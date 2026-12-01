"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { DASHBOARD_URL } from "@/lib/constants";
import "@/components/solutions/solutions-editorial.css";
import { LinguaLabModal } from "./lingua-lab-modal";
import {
  LinguaVariantAppleMinimal,
  LinguaVariantEditorial,
  LinguaVariantWhisper,
} from "./lingua-lab-variants";

type LabOptionId = "a" | "b" | "c";

const OPTIONS: Array<{ id: LabOptionId; label: string; tag: string }> = [
  { id: "a", label: "Opción A · Editorial Zero-Box", tag: "Como el Hero principal" },
  { id: "b", label: "Opción B · Apple Minimal", tag: "Enfoque total" },
  { id: "c", label: "Opción C · Editorial + Susurro", tag: "Didáctico sin cajas" },
];

/** Design Lab canvas for comparing ultra-clean Lingua hero variants + modal. */
export function LinguaLabShowcase() {
  const [selected, setSelected] = useState<LabOptionId>("a");
  const [modalOpen, setModalOpen] = useState(false);

  const googleHref = `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME&provider=google`;
  const loginHref = `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME`;

  return (
    <div className="min-h-screen bg-[#020202] text-[#f8f7fb] flex flex-col">
      {/* Top Minimal Switcher */}
      <div className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#020202]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              href="/es/solutions/lingua"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Lingua actual</span>
            </Link>
            <span className="text-[11px] uppercase tracking-[0.2em] text-purple-300 font-medium">
              Design Lab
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
            <span>Ver modal limpio</span>
          </button>
        </div>
      </div>

      {/* Main Open Canvas */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 sm:px-10 py-10">
        {selected === "a" && (
          <LinguaVariantEditorial
            onOpenModal={() => setModalOpen(true)}
            googleHref={googleHref}
            loginHref={loginHref}
          />
        )}
        {selected === "b" && (
          <LinguaVariantAppleMinimal
            onOpenModal={() => setModalOpen(true)}
            googleHref={googleHref}
            loginHref={loginHref}
          />
        )}
        {selected === "c" && (
          <LinguaVariantWhisper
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
