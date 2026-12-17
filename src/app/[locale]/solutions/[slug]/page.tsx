import React from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { SITE_URL, DASHBOARD_URL, LINGUA_INTERVIEW_URL } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import {
  getAllGuides,
  getInterviewPracticeQuestions,
  getLocalizedGuideContent,
} from "@/lib/guides";
import {
  generateAutomationCatalogSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateSolutionSchema,
  generateVideoObjectSchema,
  type FAQItem,
} from "@/lib/structured-data";
import { SolutionShell } from "@/components/solutions/solution-shell";
import { SolutionMetricsBand } from "@/components/solutions/solution-metrics-band";
import { SolutionVideoShowcase } from "@/components/solutions/solution-video-showcase";
import { SolutionStickyIndex } from "@/components/solutions/solution-sticky-index";
import { SolutionFaqList } from "@/components/solutions/solution-faq-list";
import { InterviewPractice } from "@/components/solutions/interview-practice";
import {
  LinguaQuickStartProvider,
  LinguaQuickStartTrigger,
  type LinguaQuickModalCopy,
} from "@/components/solutions/lingua-quick-start-modal";

const SOLUTION_SLUGS = ["lingua", "ai-mesh", "automation"] as const;
type SolutionSlug = (typeof SOLUTION_SLUGS)[number];

interface SolutionDetailContent {
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  badge: string;
  title1: string;
  title2: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  trialNote?: string;
  metricsBadge?: string;
  closingTitle?: string;
  closingSubtitle?: string;
  quickModal?: LinguaQuickModalCopy;
  metrics: Array<{ value: string; label: string; desc: string }>;
  capabilitiesTitle: string;
  capabilities: Array<{ title: string; description: string }>;
  faqs: FAQItem[];
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => SOLUTION_SLUGS.map((slug) => ({ locale, slug })));
}

function isValidSlug(slug: string): slug is SolutionSlug {
  return SOLUTION_SLUGS.includes(slug as SolutionSlug);
}

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isValidSlug(slug)) return {};

  const tItems = await getTranslations({ locale, namespace: "solutions.items" });
  const item = tItems.raw(slug) as SolutionDetailContent;

  return buildPageMetadata({
    locale,
    path: `/solutions/${slug}`,
    title: item.seoTitle,
    description: item.seoDescription,
    keywords: item.keywords,
  });
}

export default async function SolutionDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isValidSlug(slug)) notFound();

  setRequestLocale(locale);

  const tNav = await getTranslations({ locale, namespace: "solutions.nav" });
  const tGlobalNav = await getTranslations({ locale, namespace: "nav" });
  const tHub = await getTranslations({ locale, namespace: "solutions.hub" });
  const tGuides = await getTranslations({ locale, namespace: "solutions.guides" });
  const tFaq = await getTranslations({ locale, namespace: "faq" });
  const tItems = await getTranslations({ locale, namespace: "solutions.items" });

  const item = tItems.raw(slug) as SolutionDetailContent;
  const fullName = `${item.title1} ${item.title2}`.replace(/\.$/, "");
  const isLingua = slug === "lingua";
  const primaryHref = isLingua
    ? `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME`
    : `${DASHBOARD_URL}/?mode=signup`;
  const googleHref = `${DASHBOARD_URL}/?mode=signup&product=lingua&coupon=WELCOME&provider=google`;
  const useQuickModal = Boolean(isLingua && item.quickModal);
  const relatedGuides = getAllGuides().filter((g) => g.targetSolution === slug);
  const practiceQuestions = isLingua ? getInterviewPracticeQuestions(locale) : [];

  const tabLabels = {
    overview: tNav("tabOverview"),
    lingua: tNav("tabLingua"),
    aiMesh: tNav("tabAiMesh"),
    automation: tNav("tabAutomation"),
  };

  const tocSections = [
    ...(isLingua && practiceQuestions.length > 0
      ? [
          {
            id: "practice",
            number: "↗",
            title: locale === "es" ? "Simulador rápido" : "Quick simulator",
          },
        ]
      : []),
    ...item.capabilities.map((cap, idx) => ({
      id: `cap-${String(idx + 1).padStart(2, "0")}`,
      number: String(idx + 1).padStart(2, "0"),
      title: cap.title,
    })),
    ...item.faqs.map((faq, idx) => ({
      id: `faq-${String(idx + 1).padStart(2, "0")}`,
      number: `Q${idx + 1}`,
      title: faq.question,
    })),
  ];

  const schemas = [
    generateSolutionSchema({
      locale,
      slug,
      name: fullName,
      description: item.seoDescription,
      featureList: item.capabilities.map((c) => c.title),
    }),
    ...(slug === "automation" ? [generateAutomationCatalogSchema(locale)] : []),
    ...(slug === "lingua"
      ? [
          generateVideoObjectSchema({
            locale,
            pagePath: `/solutions/${slug}`,
            videoId: "P6eigqaFWB0",
            name: tNav("linguaVideoTitle"),
            description: tNav("linguaVideoDescription"),
            uploadDate: "2026-11-18T11:52:50-08:00",
            durationIso: "PT1M3S",
          }),
        ]
      : []),
    generateFAQSchema(item.faqs, locale, `/solutions/${slug}`),
    generateBreadcrumbSchema([
      { name: tGlobalNav("home"), url: `${SITE_URL}/${locale}` },
      { name: tHub("title1"), url: `${SITE_URL}/${locale}/solutions` },
      { name: fullName, url: `${SITE_URL}/${locale}/solutions/${slug}` },
    ]),
  ];

  const pageContent = (
    <SolutionShell
      backLabel={tNav("backToHome")}
      tabLabels={isLingua ? undefined : tabLabels}
      schemas={schemas}
    >
      {isLingua ? (
        <header className="-mt-6 sm:-mt-10 mx-auto max-w-3xl text-center flex flex-col items-center pb-14 border-b border-white/[0.08]">
          <div
            className="relative flex items-center justify-center mb-3"
            style={{ width: "clamp(6rem, 40vw - 3rem, 20rem)", aspectRatio: "1" }}
          >
            <div className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.24),transparent_70%)] blur-2xl" />
            <img
              src="/images/lingua-robot.webp"
              alt="CELAEST Lingua"
              className="lingua-robot-float relative z-10 h-full w-full object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.75)]"
            />
          </div>

          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-purple-300 mb-4">
            {item.badge}
          </span>

          <h1 className="font-display text-3xl sm:text-6xl font-semibold tracking-[-0.03em] leading-[1.06] text-white">
            <span>{item.title1} </span>
            <span className="font-normal text-zinc-400">{item.title2}</span>
          </h1>

          <Link
            href="/guides/entrevista-call-center-ingles#practice"
            className="mt-6 inline-flex flex-col items-center rounded-3xl bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
          >
            <span className="inline-flex items-center gap-2">
              {locale === "es" ? "Probar llamada de 3 turnos" : "Try a 3-turn call"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-normal text-zinc-700">
              {locale === "es" ? "Sin cuenta" : "No account needed"}
            </span>
          </Link>

          <p className="mt-5 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
            {item.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {useQuickModal ? (
              <LinguaQuickStartTrigger className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer">
                <span>{locale === "es" ? "Probar Lingua gratis 15 días" : item.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </LinguaQuickStartTrigger>
            ) : (
              <a
                href={primaryHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <span>{locale === "es" ? "Probar Lingua gratis 15 días" : item.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            )}
            <a
              href="#lingua-demo"
              className="px-4 py-3 text-sm text-zinc-400 hover:text-white transition-colors"
            >
              {item.ctaSecondary} →
            </a>
          </div>

          {item.trialNote && <p className="mt-4 text-xs text-zinc-500">{item.trialNote}</p>}
          <a
            href={LINGUA_INTERVIEW_URL}
            className="mt-4 text-sm text-violet-200 underline underline-offset-4 hover:text-white"
          >
            {locale === "es"
              ? "Ya tengo acceso: abrir el evaluador"
              : "Already have access? Open the evaluator"}
          </a>
          <a
            href="#practice"
            className="mt-4 text-sm text-violet-200 underline underline-offset-4 hover:text-white"
          >
            {locale === "es"
              ? "Probar simulador rápido ahora (sin registro)"
              : "Try quick simulator now (no signup)"}
          </a>
        </header>
      ) : (
        <header className="sol-editorial-header">
          <div className="sol-editorial-eyebrow">
            <span className="rule" />
            <span>{item.badge}</span>
            <span className="rule" />
          </div>

          <h1 className="sol-editorial-title">
            <span>{item.title1} </span>
            <em>{item.title2}</em>
          </h1>

          <p className="sol-editorial-subtitle">{item.subtitle}</p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md sm:max-w-none mx-auto">
            <a
              href={primaryHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
            >
              <span>{item.ctaPrimary}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/#pricing"
              prefetch={false}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-full border border-[#24242b] text-zinc-200 font-medium text-sm hover:border-purple-400/50 hover:text-white transition-colors"
            >
              {item.ctaSecondary}
            </Link>
          </div>
          {item.trialNote && (
            <p className="mt-4 text-xs font-mono text-zinc-300 tracking-wide">{item.trialNote}</p>
          )}
        </header>
      )}

      {isLingua && (
        <SolutionVideoShowcase
          id="lingua-demo"
          videoId="P6eigqaFWB0"
          posterUrl="/images/lingua-video-thumbnail.webp"
          eyebrow={tNav("linguaVideoEyebrow")}
          title={tNav("linguaVideoTitle")}
          description={tNav("linguaVideoDescription")}
          playLabel={tNav("linguaVideoPlay")}
          watchExternalLabel={tNav("linguaVideoWatchExternal")}
          hideExternalLink
        />
      )}

      <SolutionMetricsBand
        badge={item.metricsBadge || item.badge}
        lead1={tNav("impactLead1")}
        lead2={tNav("impactLead2")}
        metrics={item.metrics}
      />

      <div className="legal-editorial-grid pt-4">
        <div className="w-full">
          {isLingua && practiceQuestions.length > 0 && (
            <InterviewPractice questions={practiceQuestions} locale={locale} />
          )}
          <h2 className="sol-section-heading mb-10">{item.capabilitiesTitle}</h2>

          <div className="pb-12 border-b border-[#24242b]">
            {item.capabilities.map((cap, idx) => {
              const num = String(idx + 1).padStart(2, "0");
              return (
                <article
                  key={cap.title}
                  id={`cap-${num}`}
                  className="legal-section-article scroll-mt-28"
                >
                  <div className="legal-section-rule-wrap">
                    <strong className="legal-section-num">{num}</strong>
                    <span className="rule" />
                    <span className="legal-section-tag">
                      {tNav("sectionPrefix")} {num}
                    </span>
                  </div>
                  <h3 className="legal-section-title">{cap.title}</h3>
                  <div className="legal-section-paragraphs">
                    <p>{cap.description}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <SolutionFaqList
            title1={tFaq("title1")}
            title2={tFaq("title2")}
            questionPrefix={tNav("faqPrefix")}
            faqs={item.faqs}
          />

          {item.closingTitle && (
            <section className="mt-12 rounded-3xl border border-white/[0.09] bg-[#07070b] p-7 sm:p-10 text-center">
              {isLingua && (
                <div className="relative mx-auto mb-4 h-20 w-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.25),transparent_70%)] blur-md" />
                  <img
                    src="/images/lingua-robot.webp"
                    alt="CELAEST Lingua"
                    className="lingua-robot-float relative z-10 h-20 w-20 object-contain"
                  />
                </div>
              )}
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                {item.closingTitle}
              </h2>
              {item.closingSubtitle && (
                <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
                  {item.closingSubtitle}
                </p>
              )}
              <div className="mt-6 flex justify-center">
                {useQuickModal ? (
                  <LinguaQuickStartTrigger className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors cursor-pointer">
                    <span>{item.ctaPrimary}</span>
                    <ArrowRight className="w-4 h-4" />
                  </LinguaQuickStartTrigger>
                ) : (
                  <a
                    href={primaryHref}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
                  >
                    <span>{item.ctaPrimary}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
              {item.trialNote && <p className="mt-4 text-xs text-zinc-500">{item.trialNote}</p>}
            </section>
          )}

          {relatedGuides.length > 0 && (
            <section className="mt-14 pt-10 border-t border-[#24242b]">
              <div className="mb-6">
                <h2 className="sol-section-heading">
                  {tGuides("title1")} <em>{tGuides("title2")}</em>
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {relatedGuides.map((guide) => {
                  const guideContent = getLocalizedGuideContent(guide, locale);
                  return (
                    <Link
                      key={guide.slug}
                      href={`/guides/${guide.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-[#24242b] bg-[#0a0a0e]/70 p-5 transition-colors hover:border-purple-400/50"
                    >
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-widest text-[#a855f7] block mb-2">
                          {guideContent.category} ·{" "}
                          {tGuides("minRead", { minutes: guide.readMinutes })}
                        </span>
                        <h3 className="text-base font-medium text-white group-hover:text-purple-300 transition-colors mb-2">
                          {guideContent.title} {guideContent.titleHighlight}
                        </h3>
                        <p className="text-sm text-[#a9a8b5] line-clamp-2 mb-4">
                          {guideContent.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-white group-hover:text-purple-300">
                        <span>{tGuides("readGuide")}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        <SolutionStickyIndex
          eyebrow={tNav("indexEyebrow")}
          sections={tocSections}
          supportPrompt={tNav("supportPrompt")}
          contactLabel={tFaq("contactSupport")}
          ctaHref={isLingua ? primaryHref : undefined}
          ctaLabel={isLingua ? item.ctaPrimary : undefined}
          ctaNode={
            useQuickModal ? (
              <LinguaQuickStartTrigger className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-zinc-950 font-medium text-xs tracking-wide hover:bg-zinc-200 transition-colors cursor-pointer">
                {item.ctaPrimary}
              </LinguaQuickStartTrigger>
            ) : undefined
          }
        />
      </div>
    </SolutionShell>
  );

  if (useQuickModal && item.quickModal) {
    return (
      <LinguaQuickStartProvider
        copy={item.quickModal}
        googleHref={googleHref}
        loginHref={primaryHref}
      >
        {pageContent}
      </LinguaQuickStartProvider>
    );
  }

  return pageContent;
}
