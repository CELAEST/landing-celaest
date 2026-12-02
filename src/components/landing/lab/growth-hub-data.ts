export type LeadStatus = "pending" | "replied" | "skipped";

export interface GrowthLead {
  id: string;
  subreddit: string;
  title: string;
  snippet: string;
  url: string;
  createdUtc: number;
  numComments: number;
  suggestedReply: string;
}

export interface DirectoryItem {
  id: string;
  name: string;
  benefit: string;
  submitUrl: string;
}

export interface CopyKitField {
  id: string;
  label: string;
  value: string;
}

export interface DailyRoutineTask {
  id: string;
  title: string;
  detail: string;
  duration: string;
}

const SUBREDDITS = [
  "Colombia",
  "devcolombia",
  "taquerosprogramadores",
  "mexico",
  "EnglishLearning",
  "learnenglish",
];

const INTENT_REGEX =
  /(ingl[eé]s|english|call\s*center\s*biling|biling[uü]e|speaking|pronunciaci[oó]n|pronunciation|fluency|toefl|ielts|entrevista.*ingl|ingl.*entrevista|miedo.*hablar.*ingl|pena.*hablar)/i;

const EXCLUDE_REGEX =
  /(pol[ií]tica|petro|uribe|elecciones|oposici[oó]n|f[uú]tbol|partido|meme|android\s*test)/i;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function buildReply(subreddit: string, title: string, selftext: string): string {
  const isSpanish =
    /[áéíóúñ]|ingl[eé]s|entrevista|trabajo|pena|hola|colombia|call\s*center|biling|mexico|taqueros/i.test(
      `${subreddit} ${title} ${selftext}`,
    );

  if (isSpanish) {
    return [
      "Un truco que ayuda muchísimo antes de la entrevista: grábate 2 minutos respondiendo en voz alta las 3 preguntas fijas (*Tell me about yourself*, *Why this role?*, *Biggest challenge*) y revisa qué frases suenan traducidas literal del español.",
      "",
      "Si quieres ensayarlo hablando con una IA que simula entrevistas laborales en vivo y te corrige pronunciación y naturalidad al instante, tienes **15 días gratis sin tarjeta** en https://celaest.com/lingua (corre directo en el navegador).",
    ].join("\n");
  }

  return [
    "A practical trick before speaking calls: record yourself answering 3 core prompts out loud (*Tell me about yourself*, *Why this role?*, *Hardest problem solved*) and swap any stiff phrasing for natural speech.",
    "",
    "If you want a live AI voice partner to run realistic mock interviews and give instant feedback on phrasing/IPA pronunciation, there is a **15-day free trial (no card required)** at https://celaest.com/lingua straight in the browser.",
  ].join("\n");
}

export function formatRelativeAge(createdUtc: number): string {
  const mins = Math.max(1, Math.round((Date.now() / 1000 - createdUtc) / 60));
  if (mins < 60) return `hace ${mins}m`;
  const hrs = Math.round(mins / 60);
  return hrs >= 24 ? `hace ${Math.round(hrs / 24)}d` : `hace ${hrs}h`;
}

/**
 * Fetches live high-intent Reddit threads directly in the browser via Arctic Shift
 * (rate-limit safe sequential requests, zero API keys required).
 */
export async function fetchLiveRedditLeads(): Promise<GrowthLead[]> {
  const seen = new Map<string, GrowthLead>();
  const after = Math.floor(Date.now() / 1000) - 7 * 86400;

  for (const subreddit of SUBREDDITS) {
    try {
      const url = `https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=${encodeURIComponent(subreddit)}&after=${after}&limit=45&sort=desc`;
      const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (!res.ok) continue;
      const json = (await res.json()) as {
        data?: Array<{
          id?: string;
          subreddit?: string;
          title?: string;
          selftext?: string;
          permalink?: string;
          created_utc?: number;
          num_comments?: number;
          over_18?: boolean;
          locked?: boolean;
          removed_by_category?: string | null;
        }>;
      };
      for (const p of json?.data ?? []) {
        if (!p?.id || !p.permalink || p.over_18 || p.locked) continue;
        if (p.removed_by_category || p.selftext === "[removed]" || p.selftext === "[deleted]") {
          continue;
        }
        const title = p.title || "";
        const selftext = p.selftext || "";
        if (!INTENT_REGEX.test(`${title}\n${selftext}`) || EXCLUDE_REGEX.test(title)) {
          continue;
        }
        const cleanUrl = p.permalink.startsWith("http")
          ? p.permalink
          : `https://www.reddit.com${p.permalink}`;
        seen.set(p.id, {
          id: p.id,
          subreddit: p.subreddit || subreddit,
          title,
          snippet: selftext.replace(/\s+/g, " ").trim().slice(0, 200),
          url: cleanUrl,
          createdUtc: p.created_utc ?? Math.floor(Date.now() / 1000),
          numComments: p.num_comments ?? 0,
          suggestedReply: buildReply(p.subreddit || subreddit, title, selftext),
        });
      }
    } catch {
      /* continue remaining subreddits */
    }
    await sleep(450);
  }

  return Array.from(seen.values())
    .sort((a, b) => b.createdUtc - a.createdUtc)
    .slice(0, 18);
}

export const DIRECTORY_COPY_KIT: CopyKitField[] = [
  { id: "url", label: "URL oficial", value: "https://celaest.com/lingua" },
  {
    id: "tagline",
    label: "Tagline (EN)",
    value: "Live AI English voice coach for interviews & meetings",
  },
  {
    id: "short",
    label: "Descripción corta",
    value:
      "Practice real English interviews, workplace meetings, and IPA pronunciation with a live AI voice coach directly in your browser. 15 days free, no credit card.",
  },
  {
    id: "long",
    label: "Descripción larga",
    value:
      "CELAEST Lingua is a browser-based AI English fluency studio built for professionals, software engineers, and remote job seekers. Practice realistic mock interviews, live voice conversations, contextual IPA reading, and business writing — 15 days free (no card required), then $7 USD/month (COP $28,000/mo).",
  },
  {
    id: "competitors",
    label: "Competidores / Tags",
    value: "ELSA Speak, Cambly, Speak, Open English, Duolingo",
  },
];

export const SEO_DIRECTORIES: DirectoryItem[] = [
  {
    id: "alternativeto",
    name: "AlternativeTo",
    benefit: "Capta búsquedas de 'alternativa a ELSA Speak / Cambly / Open English'",
    submitUrl: "https://alternativeto.net/manage/add-app/",
  },
  {
    id: "saashub",
    name: "SaaSHub",
    benefit: "Backlink editorial fuerte + comparativas SaaS",
    submitUrl: "https://www.saashub.com/submit",
  },
  {
    id: "futurepedia",
    name: "Futurepedia",
    benefit: "Tráfico diario buscando herramientas de IA",
    submitUrl: "https://www.futurepedia.io/submit-tool",
  },
  {
    id: "theresanai",
    name: "There's An AI For That",
    benefit: "Directorio #1 en Google para herramientas IA",
    submitUrl: "https://theresanaiforthat.com/submit/",
  },
  {
    id: "toolify",
    name: "Toolify.ai",
    benefit: "Posiciona rápido fichas en inglés/español",
    submitUrl: "https://www.toolify.ai/submit",
  },
  {
    id: "producthunt",
    name: "Product Hunt",
    benefit: "Autoridad de dominio alta + pico de tráfico",
    submitUrl: "https://www.producthunt.com/posts/new",
  },
];

export const DAILY_ROUTINE_ITEMS: DailyRoutineTask[] = [
  {
    id: "reddit-3",
    title: "Responder 3 hilos calientes en Reddit",
    detail:
      "Dale 'Buscar leads ahora', abre 3 hilos pendientes, pega la respuesta útil y márcalos como Respondidos.",
    duration: "5 min",
  },
  {
    id: "clip-post",
    title: "Publicar o programar 1 video corto real",
    detail:
      "Graba 25s con tu celular mostrando Lingua corrigiendo una frase de entrevista y sube en TikTok / Reels / Shorts con celaest.com/lingua.",
    duration: "6 min",
  },
  {
    id: "linkedin-dm",
    title: "1 comentario útil en LinkedIn o grupo remoto",
    detail:
      "Busca 'entrevista en inglés' o 'call center bilingüe' y ofrece los 15 días gratis sin tarjeta.",
    duration: "4 min",
  },
];
