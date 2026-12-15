import React from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import {
  getAllGuides,
  getAllGuideSlugs,
  getGuideBySlug,
  getInterviewPracticeQuestions,
  getLocalizedGuideContent,
} from "@/lib/guides";
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateTechArticleSchema,
} from "@/lib/structured-data";
import { SolutionShell } from "@/components/solutions/solution-shell";
import { SolutionStickyIndex } from "@/components/solutions/solution-sticky-index";
import { SolutionFaqList } from "@/components/solutions/solution-faq-list";
import { LegalSectionView } from "@/components/legal/legal-section-view";
import { InterviewPractice } from "@/components/solutions/interview-practice";
import { CallCenterPractice } from "@/components/solutions/call-center-practice";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getAllGuideSlugs().map((slug) => ({ locale, slug })));
}

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale, slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  const content = getLocalizedGuideContent(guide, locale);

  const allGuides = getAllGuides();
  const currentIdx = allGuides.findIndex((g) => g.slug === slug);
  const rotatedOthers = [
    ...allGuides.slice(currentIdx + 1),
    ...allGuides.slice(0, Math.max(0, currentIdx)),
  ];
  const sameSolution = rotatedOthers.filter((g) => g.targetSolution === guide.targetSolution);
  const otherSolutions = rotatedOthers.filter((g) => g.targetSolution !== guide.targetSolution);
  const relatedPlaybooks = [...sameSolution.slice(0, 2), ...otherSolutions].slice(0, 4);
  return buildPageMetadata({
    locale,
    path: `/guides/${slug}`,
    title: content.seoTitle,
    description: content.description,
    keywords: content.keywords,
  });
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  setRequestLocale(locale);

  const tGuides = await getTranslations({ locale, namespace: "solutions.guides" });
  const tNav = await getTranslations({ locale, namespace: "solutions.nav" });
  const tGlobalNav = await getTranslations({ locale, namespace: "nav" });
  const tFaq = await getTranslations({ locale, namespace: "faq" });

  const content = getLocalizedGuideContent(guide, locale);

  const allGuides = getAllGuides();
  const currentIdx = allGuides.findIndex((g) => g.slug === slug);
  const rotatedOthers = [
    ...allGuides.slice(currentIdx + 1),
    ...allGuides.slice(0, Math.max(0, currentIdx)),
  ];
  const sameSolution = rotatedOthers.filter((g) => g.targetSolution === guide.targetSolution);
  const otherSolutions = rotatedOthers.filter((g) => g.targetSolution !== guide.targetSolution);
  const relatedPlaybooks = [...sameSolution.slice(0, 2), ...otherSolutions].slice(0, 4);

  const rehearsal =
    slug === "ingles-tecnico-entrevistas-ia" ||
    slug === "simuladores-entrevista-ingles-ia-comparativa";
  const callCenter = slug === "entrevista-call-center-ingles";
  const practiceQuestions = rehearsal ? getInterviewPracticeQuestions(locale) : [];
  const tocSections = [
    ...(callCenter
      ? [
          {
            id: "practice",
            number: "↗",
            title: locale === "es" ? "Llamada de práctica" : "Practice call",
          },
        ]
      : []),
    ...(rehearsal
      ? [
          {
            id: "practice",
            number: "↗",
            title: locale === "es" ? "Ensayo guiado" : "Guided rehearsal",
          },
        ]
      : []),
    ...content.sections.map((s) => ({
      id: s.id,
      number: s.number,
      title: s.title,
    })),
    ...content.faqs.map((faq, idx) => ({
      id: `faq-${String(idx + 1).padStart(2, "0")}`,
      number: `Q${idx + 1}`,
      title: faq.question,
    })),
  ];

  const schemas = [
    generateTechArticleSchema({
      locale,
      slug,
      headline: `${content.title} ${content.titleHighlight}`,
      description: content.description,
      datePublished: guide.publishedAt,
      updatedAt: guide.updatedAt,
      languageGuide: guide.targetSolution === "lingua",
      keywords: content.keywords,
      articleSection: content.category,
    }),
    generateFAQSchema(content.faqs, locale, `/guides/${slug}`),
    generateBreadcrumbSchema([
      { name: tGlobalNav("home"), url: `${SITE_URL}/${locale}` },
      { name: tGuides("title1"), url: `${SITE_URL}/${locale}/guides` },
      { name: content.title, url: `${SITE_URL}/${locale}/guides/${slug}` },
    ]),
  ];

  return (
    <SolutionShell backLabel={tGuides("allGuides")} backHref="/guides" schemas={schemas}>
      <header className="sol-editorial-header mb-12">
        <div className="sol-editorial-eyebrow">
          <span className="rule" />
          <span>{content.category}</span>
          <span className="rule" />
        </div>

        <h1 className="sol-editorial-title">
          <span>{content.title} </span>
          <em>{content.titleHighlight}</em>
        </h1>

        <p className="sol-editorial-subtitle">{content.description}</p>

        <div className="legal-editorial-meta">
          <span>{tGuides("minRead", { minutes: guide.readMinutes })}</span>
          <span className="dot">•</span>
          <span>{guide.publishedAt}</span>
        </div>
      </header>

      <div className="legal-editorial-grid pt-4">
        <div className="w-full">
          {callCenter && <CallCenterPractice locale={locale} />}
          {rehearsal && practiceQuestions.length > 0 && (
            <InterviewPractice questions={practiceQuestions} locale={locale} />
          )}
          <div className="pb-12 border-b border-[#24242b]">
            {content.sections.map((section) => (
              <LegalSectionView key={section.id} section={section} />
            ))}
          </div>

          {locale === "es" && slug === "catalogo-tienda-automatizaciones-ia-workflows" && (
            <nav
              aria-label="Recursos para automatizar procesos"
              className="my-8 flex flex-col gap-4 text-violet-300 underline underline-offset-4"
            >
              <Link href="/guides/automatizacion-excel-python-empresas">
                Cómo automatizar informes con Excel y Python
              </Link>
              <Link href="/solutions/ai-mesh">
                Comparar modelos de inteligencia artificial con Malla IA
              </Link>
            </nav>
          )}
          {guide.targetSolution === "lingua" && !callCenter && (
            <Link
              href="/guides/entrevista-call-center-ingles#practice"
              className="mt-8 block text-violet-300 underline underline-offset-4 hover:text-white"
            >
              {locale === "es"
                ? "Practicar una llamada de call center en inglés"
                : "Practice a call center interview in English"}
            </Link>
          )}
          {guide.targetSolution === "lingua" && (
            <Link
              className="my-8 inline-flex items-center gap-3 text-violet-300 underline underline-offset-4 hover:text-white"
              href={
                slug === "simuladores-entrevista-ingles-ia-comparativa"
                  ? "/guides/preguntas-entrevista-trabajo-ingles-respuestas"
                  : rehearsal
                    ? "/guides/tell-me-about-yourself-sin-experiencia"
                    : "/guides/ingles-tecnico-entrevistas-ia#practice"
              }
            >
              {slug === "simuladores-entrevista-ingles-ia-comparativa"
                ? locale === "es"
                  ? "Ver las 20 preguntas más frecuentes en inglés"
                  : "See the 20 most common English interview questions"
                : rehearsal
                  ? locale === "es"
                    ? "Cómo presentarte en inglés sin experiencia laboral"
                    : "How to introduce yourself with no work experience"
                  : locale === "es"
                    ? "Ensayar tres preguntas con audio y cronómetro"
                    : "Rehearse three questions with audio and a timer"}
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </Link>
          )}
          <SolutionFaqList
            title1={tFaq("title1")}
            title2={tFaq("title2")}
            questionPrefix={tNav("faqPrefix")}
            faqs={content.faqs}
          />

          <section className="mt-12 pt-10 border-t border-[#24242b]">
            <h2 className="sol-section-heading mb-6">
              {locale === "es" ? "Guías " : "Related "}
              <em>{locale === "es" ? "relacionadas." : "playbooks."}</em>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedPlaybooks.map((rel) => {
                const relContent = getLocalizedGuideContent(rel, locale);
                return (
                  <Link
                    key={rel.slug}
                    href={`/guides/${rel.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#24242b] bg-[#0a0a0e]/70 p-5 transition-colors hover:border-purple-400/50"
                  >
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-[#a855f7] block mb-2">
                        {relContent.category} · {tGuides("minRead", { minutes: rel.readMinutes })}
                      </span>
                      <h3 className="text-base font-medium text-white group-hover:text-purple-300 transition-colors mb-2">
                        {relContent.title} {relContent.titleHighlight}
                      </h3>
                      <p className="text-sm text-[#a9a8b5] line-clamp-2 mb-4">
                        {relContent.description}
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

          <div className="mt-12 pt-8 border-t border-[#24242b] flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#a855f7] block mb-1">
                {tGuides("relatedSolutionLabel")}
              </span>
              <p className="text-sm text-[#a9a8b5]">{content.socialHooks.cta}</p>
            </div>
            <Link
              href={`/solutions/${guide.targetSolution}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-zinc-950 font-medium text-sm hover:bg-zinc-200 transition-colors"
            >
              <span>{tGuides("relatedSolutionCta")}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <SolutionStickyIndex
          eyebrow={tNav("indexEyebrow")}
          sections={tocSections}
          supportPrompt={tNav("supportPrompt")}
          contactLabel={tFaq("contactSupport")}
        />
      </div>
    </SolutionShell>
  );
}
