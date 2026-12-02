import React from "react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { GrowthHubView } from "@/components/landing/lab/growth-hub-view";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: "Lingua Growth Hub | CELAEST",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LinguaGrowthHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <GrowthHubView />;
}
