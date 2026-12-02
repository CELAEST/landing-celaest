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
  "devsarg",
  "mexico",
  "Bogota",
  "medellin",
  "programacion",
  "EnglishLearning",
  "learnenglish",
  "languagelearning",
  "remotejobs",
];

const MAX_PER_SUBREDDIT = 2;

const INTENT_REGEX =
  /(ingl[eé]s|english|call\s*center\s*biling|biling[uü]e|speaking|pronunciaci[oó]n|pronunciation|fluency|toefl|ielts|entrevista.*ingl|ingl.*entrevista|miedo.*hablar.*ingl|pena.*hablar)/i;

const EXCLUDE_REGEX =
  /(pol[ií]tica|petro|uribe|elecciones|oposici[oó]n|f[uú]tbol|partido|meme|android\s*test)/i;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type ReplyTopic = "interview" | "call_center" | "freeze_speaking" | "pronunciation" | "general";

function detectTopic(text: string): ReplyTopic {
  if (/(entrevista|interview|recruiter|tech\s*screen|hiring|job\s*offer)/i.test(text)) {
    return "interview";
  }
  if (
    /(call\s*center|bpo|tp|teleperformance|concentrix|biling[uü]e|customer\s*service)/i.test(text)
  ) {
    return "call_center";
  }
  if (
    /(miedo|pena|trabo|bloqueo|freeze|nervious|nervios|shy|afraid|confidence|confident)/i.test(text)
  ) {
    return "freeze_speaking";
  }
  if (/(pronunciaci[oó]n|pronunciation|accent|acento|ipa|phonetics|shadowing)/i.test(text)) {
    return "pronunciation";
  }
  return "general";
}

function stableVariantIndex(id: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash % length;
}

const ES_REPLIES: Record<ReplyTopic, string[]> = {
  interview: [
    "Un truco rápido para entrevistas en inglés: prepara 3 historias cortas usando STAR (*Situación, Tarea, Acción, Resultado*) y dilas en voz alta sin leer guion.\n\nSi quieres practicar con un simulador de entrevista en vivo que te responde y corrige pronunciación y naturalidad al instante, tienes **15 días gratis sin tarjeta** en https://celaest.com/lingua.",
    "Lo que más pesa en entrevistas remotas no es tener acento perfecto sino responder con estructura clara en menos de 90 segundos.\n\nSi te sirve entrenar esa soltura hablando con una IA en tiempo real (con feedback de vocabulario y fluidez), en https://celaest.com/lingua hay **15 días gratis sin tarjeta** directo en el navegador.",
  ],
  call_center: [
    "Para pasar filtros BPO/call center bilingüe ayuda muchísimo practicar respuestas bajo presión (objeciones de clientes, calma al escuchar rápido y frases puente como *Let me double-check that for you*).\n\nSi quieres ensayar diálogos en voz alta sin pena con feedback instantáneo, tienes **15 días gratis sin tarjeta** en https://celaest.com/lingua.",
    "Muchos se quedan en la prueba oral del call center por pausas largas buscando palabras. Grabar 5 minutos diarios respondiendo escenarios de soporte acelera muchísimo el B2 práctico.\n\nPuedes probar escenarios conversacionales con IA en vivo (**15 días gratis sin tarjeta**) en https://celaest.com/lingua.",
  ],
  freeze_speaking: [
    "Ese bloqueo al hablar pasa porque el cerebro traduce palabra por palabra antes de soltar la frase. Sirve mucho narrar en voz alta lo que haces en 2 minutos al día aunque cometas errores.\n\nPara quitar el miedo sin presión social, en https://celaest.com/lingua puedes hablar con una IA en vivo que te corrige con tacto (**15 días gratis sin tarjeta**).",
    "El miedo a trabarse casi siempre baja cuando pasas de consumir inglés pasivo (videos/apps de botones) a responder en voz alta 10 minutos seguidos.\n\nSi buscas un espacio cero juicios para soltarte hablando en tiempo real, tienes **15 días gratis sin tarjeta** en https://celaest.com/lingua.",
  ],
  pronunciation: [
    "Un cambio enorme en pronunciación es enfocarse en los sonidos que no existen en español (*th*, vocales cortas vs. largas y ritmo de sílaba tónica) usando *shadowing* con frases reales.\n\nEn https://celaest.com/lingua puedes practicar lectura y conversación con análisis fonético (IPA) al instante — tienes **15 días gratis sin tarjeta**.",
    "Más que copiar un acento nativo, lo clave para que te entiendan fácil es marcar bien las terminaciones (*-ed*, *-s*) y la entonación de pregunta/afirmación.\n\nSi quieres retroalimentación puntual mientras hablas o lees en voz alta, prueba los **15 días gratis sin tarjeta** en https://celaest.com/lingua.",
  ],
  general: [
    "La diferencia más grande entre estancarse en intermedio y hablar fluido es pasar al menos 10 minutos al día produciendo frases propias en voz alta.\n\nSi quieres un tutor conversacional con IA en el navegador para practicar temas reales y ver correcciones al momento, tienes **15 días gratis sin tarjeta** en https://celaest.com/lingua.",
    "Combinar lectura corta diaria con conversación inmediata (resumiendo en voz alta lo que leíste) fija muchísimo mejor el vocabulario que memorizar listas sueltas.\n\nEn https://celaest.com/lingua puedes hacer justo ese circuito con voz en vivo (**15 días gratis sin tarjeta**).",
  ],
};

const EN_REPLIES: Record<ReplyTopic, string[]> = {
  interview: [
    "A practical trick before English job interviews: record 90-second STAR answers out loud for 3 core stories (*conflict, ownership, toughest bug/project*) and trim stiff filler.\n\nIf you want a live AI voice partner to run realistic mock interviews with instant phrasing & pronunciation feedback, there's a **15-day free trial (no card required)** at https://celaest.com/lingua.",
    "Hiring managers care far less about a foreign accent than clear structure under time pressure. Practicing follow-up questions out loud makes the biggest difference.\n\nYou can run live mock conversations in the browser (**15-day free trial, no card needed**) at https://celaest.com/lingua.",
  ],
  call_center: [
    "For bilingual support/call center screenings, drilling natural buffer phrases (*Let me look into that right away*) plus fast clarification loops helps avoid awkward silences.\n\nIf you want pressure-free voice practice with instant feedback, there is a **15-day free trial (no card)** at https://celaest.com/lingua.",
  ],
  freeze_speaking: [
    "Freezing mid-sentence usually happens when you try to translate grammar rules in real time instead of thinking in short chunks. Daily 5-minute low-stakes speaking drills break that habit fast.\n\nIf you want an always-available AI speaking partner in the browser, try **15 days free (no card required)** at https://celaest.com/lingua.",
    "Confidence jumps once speaking feels safe to mess up. Talking aloud on everyday topics for 10 minutes before real calls lowers hesitation quickly.\n\nThere's a **15-day free trial (no card)** for live browser voice practice at https://celaest.com/lingua.",
  ],
  pronunciation: [
    "Focusing on vowel length contrasts and word stress patterns usually improves clarity faster than trying to copy a full native accent.\n\nIf you want live voice practice with IPA hints and instant phrasing feedback, check out the **15-day free trial (no card)** at https://celaest.com/lingua.",
  ],
  general: [
    "The fastest jump from passive comprehension to fluent speaking is summarizing what you read out loud and getting immediate gentle corrections on phrasing.\n\nYou can test a live AI speaking & reading workflow in the browser (**15-day free trial, no card required**) at https://celaest.com/lingua.",
    "Short daily speaking loops beat long passive study sessions every time—especially when you get feedback on natural expressions right as you speak.\n\nIf you want to try a browser-based AI voice coach, there's a **15-day free trial (no card)** at https://celaest.com/lingua.",
  ],
};

function buildReply(id: string, subreddit: string, title: string, selftext: string): string {
  const combined = `${subreddit} ${title} ${selftext}`;
  const isSpanish =
    /[áéíóúñ]|ingl[eé]s|entrevista|trabajo|pena|hola|colombia|call\s*center|biling|mexico|taqueros|bogot[aá]|medell[ií]n|programaci[oó]n/i.test(
      combined,
    );
  const topic = detectTopic(combined);
  const pool = isSpanish ? ES_REPLIES[topic] : EN_REPLIES[topic];
  return pool[stableVariantIndex(id, pool.length)];
}

export function formatRelativeAge(createdUtc: number): string {
  const mins = Math.max(1, Math.round((Date.now() / 1000 - createdUtc) / 60));
  if (mins < 60) return `hace ${mins}m`;
  const hrs = Math.round(mins / 60);
  return hrs >= 24 ? `hace ${Math.round(hrs / 24)}d` : `hace ${hrs}h`;
}

/**
 * Diversifies filtered leads: caps at MAX_PER_SUBREDDIT per community and interleaves round-robin.
 */
export function diversifyLeads(
  leads: GrowthLead[],
  maxPerSubreddit = MAX_PER_SUBREDDIT,
  limit = 18,
): GrowthLead[] {
  const buckets = new Map<string, GrowthLead[]>();
  const sorted = [...leads].sort((a, b) => b.createdUtc - a.createdUtc);

  for (const lead of sorted) {
    const key = lead.subreddit.toLowerCase();
    const list = buckets.get(key) ?? [];
    if (list.length < maxPerSubreddit) {
      list.push(lead);
      buckets.set(key, list);
    }
  }

  const orderedBuckets = Array.from(buckets.values());
  const diversified: GrowthLead[] = [];

  for (let round = 0; round < maxPerSubreddit && diversified.length < limit; round += 1) {
    for (const bucket of orderedBuckets) {
      if (bucket[round]) {
        diversified.push(bucket[round]);
        if (diversified.length >= limit) break;
      }
    }
  }

  return diversified;
}

/**
 * Fetches live high-intent Reddit threads directly in the browser via Arctic Shift
 * (rate-limit safe sequential requests, capped at max 2 per subreddit and interleaved).
 */
export async function fetchLiveRedditLeads(): Promise<GrowthLead[]> {
  const seen = new Map<string, GrowthLead>();
  const after = Math.floor(Date.now() / 1000) - 14 * 86400;

  for (const subreddit of SUBREDDITS) {
    try {
      const url = `https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=${encodeURIComponent(subreddit)}&after=${after}&limit=35&sort=desc`;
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
        const subName = p.subreddit || subreddit;
        seen.set(p.id, {
          id: p.id,
          subreddit: subName,
          title,
          snippet: selftext.replace(/\s+/g, " ").trim().slice(0, 200),
          url: cleanUrl,
          createdUtc: p.created_utc ?? Math.floor(Date.now() / 1000),
          numComments: p.num_comments ?? 0,
          suggestedReply: buildReply(p.id, subName, title, selftext),
        });
      }
    } catch {
      /* continue remaining subreddits */
    }
    await sleep(350);
  }

  return diversifyLeads(Array.from(seen.values()));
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
