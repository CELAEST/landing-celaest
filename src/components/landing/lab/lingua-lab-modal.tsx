"use client";

import React, { useEffect } from "react";
import { ArrowRight, X } from "lucide-react";

interface LinguaLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  googleHref: string;
  loginHref: string;
}

/** Ultra-minimal quick-start auth modal featuring the floating Lingua robot. */
export function LinguaLabModal({ isOpen, onClose, googleHref, loginHref }: LinguaLabModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[380px] rounded-3xl border border-white/[0.09] bg-[#07070b] px-7 py-8 text-center shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-500 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative mx-auto mb-5 h-20 w-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.28),transparent_70%)] blur-md" />
          <img
            src="/images/lingua-robot.webp"
            alt="Lingua AI Coach"
            className="lingua-robot-float relative z-10 h-20 w-20 object-contain"
          />
        </div>

        <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
          Empieza tus 15 días gratis
        </h3>
        <p className="mt-2 text-sm text-zinc-400">Sin tarjeta · Activación automática al entrar</p>

        <div className="mt-7 space-y-3">
          <a
            href={googleHref}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.98-2.19-6.96-5.13H1.04v3.14C3.05 21.17 7.21 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.04 14.04A7.18 7.18 0 0 1 4.66 12c0-.71.13-1.4.38-2.04V6.82H1.04A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.04 5.18l4-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.83 1.04 6.82l4 3.14C6.02 6.94 8.76 4.75 12 4.75Z"
              />
            </svg>
            <span>Continuar con Google</span>
          </a>

          <a
            href={loginHref}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-zinc-200 hover:border-purple-400/50 hover:text-white transition-colors"
          >
            <span>Usar correo electrónico</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <p className="mt-5 text-xs text-zinc-500">Luego COP $28.000/mes ($7 USD)</p>
      </div>
    </div>
  );
}
