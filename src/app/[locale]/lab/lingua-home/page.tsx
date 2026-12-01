import React from "react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { LinguaHomeLabShowcase } from "@/components/landing/lab/lingua-home-lab-showcase";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: "Lingua Home Section Lab | CELAEST",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LinguaHomeLabPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <LinguaHomeLabShowcase />;
}
