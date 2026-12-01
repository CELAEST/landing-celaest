import React from "react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { LinguaLabShowcase } from "@/components/landing/lab/lingua-lab-showcase";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: "Lingua Design Lab | CELAEST",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LinguaLabPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <LinguaLabShowcase />;
}
