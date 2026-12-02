#!/usr/bin/env node
/**
 * CELAEST Lingua · Free Reddit High-Intent Lead Radar
 * Uses Arctic Shift (real-time) with PullPush fallback (rate-limit safe),
 * filtering strictly to relevant LatAm & English-learning subreddits.
 */

import fs from "node:fs";
import path from "node:path";

const SUBREDDITS = [
  "Colombia",
  "devcolombia",
  "taquerosprogramadores",
  "devsarg",
  "mexico",
  "EnglishLearning",
  "learnenglish",
];

const INTENT_REGEX =
  /(ingl[eé]s|english|call\s*center\s*biling|biling[uü]e|speaking|pronunciaci[oó]n|pronunciation|fluency|toefl|ielts|entrevista.*ingl|ingl.*entrevista|miedo.*hablar.*ingl|pena.*hablar)/i;

const EXCLUDE_REGEX = /(pol[ií]tica|petro|uribe|elecciones|oposici[oó]n|f[uú]tbol|partido|meme|android\s*test)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function formatAge(createdUtc) {
  const mins = Math.max(1, Math.round((Date.now() / 1000 - createdUtc) / 60));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.round(mins / 60);
  return hrs >= 24 ? `${Math.round(hrs / 24)}d` : `${hrs}h`;
}

function buildSuggestedReply(post) {
  const isSpanish =
    /[áéíóúñ]|ingl[eé]s|entrevista|trabajo|pena|hola|colombia|call\s*center|biling|mexico|argentina/i.test(
      `${post.subreddit} ${post.title} ${post.selftext || ""}`,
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

async function fetchSubredditPosts(subreddit) {
  const after = Math.floor(Date.now() / 1000) - 30 * 86400;
  const arcticUrl = `https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=${encodeURIComponent(subreddit)}&after=${after}&limit=50&sort=desc`;
  try {
    const res = await fetch(arcticUrl, { signal: AbortSignal.timeout(8000) });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json?.data)) return json.data;
    }
  } catch {
    /* fallback below */
  }

  const pullUrl = `https://api.pullpush.io/reddit/search/submission/?subreddit=${encodeURIComponent(subreddit)}&sort=desc&sort_type=created_utc&size=50`;
  const res = await fetch(pullUrl, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? [];
}

async function main() {
  const seen = new Map();

  for (const subreddit of SUBREDDITS) {
    try {
      const posts = await fetchSubredditPosts(subreddit);
      for (const p of posts) {
        if (!p?.id || !p.permalink || p.over_18 || p.locked) continue;
        if (p.removed_by_category || p.selftext === "[removed]" || p.selftext === "[deleted]") {
          continue;
        }
        const combined = `${p.title || ""}\n${p.selftext || ""}`;
        if (!INTENT_REGEX.test(combined) || EXCLUDE_REGEX.test(p.title || "")) continue;
        seen.set(p.id, p);
      }
    } catch (err) {
      console.warn(`[warn] r/${subreddit}: ${err.message}`);
    }
    await sleep(600);
  }

  const leads = Array.from(seen.values())
    .sort((a, b) => (b.created_utc ?? 0) - (a.created_utc ?? 0))
    .slice(0, 15);

  const lines = [
    `# Reddit High-Intent Leads — CELAEST Lingua`,
    `Generado: ${new Date().toLocaleString("es-CO", { timeZone: "America/Bogota" })}`,
    `Total encontrados: **${leads.length}**`,
    "",
  ];

  leads.forEach((post, i) => {
    const link = post.permalink.startsWith("http")
      ? post.permalink
      : `https://www.reddit.com${post.permalink}`;
    const snippet = (post.selftext || "").replace(/\s+/g, " ").trim().slice(0, 220);
    lines.push(
      `## ${i + 1}. [r/${post.subreddit}] ${post.title}`,
      `- **Enlace:** ${link}`,
      `- **Hace:** ${formatAge(post.created_utc)} · **Comentarios:** ${post.num_comments ?? 0}`,
      snippet ? `- **Contexto:** ${snippet}${post.selftext.length > 220 ? "..." : ""}` : "",
      "",
      "**Respuesta sugerida (copiar y pegar):**",
      "```markdown",
      buildSuggestedReply(post),
      "```",
      "",
    );
  });

  const outPath = path.resolve(process.cwd(), "content", "REDDIT-LEADS-TODAY.md");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lines.filter(Boolean).join("\n"), "utf8");

  console.log(`Found ${leads.length} high-intent leads -> ${outPath}`);
  leads.slice(0, 8).forEach((p, idx) => {
    const link = p.permalink.startsWith("http")
      ? p.permalink
      : `https://www.reddit.com${p.permalink}`;
    console.log(
      `${idx + 1}. [r/${p.subreddit} · ${formatAge(p.created_utc)}] ${p.title}\n   ${link}`,
    );
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
