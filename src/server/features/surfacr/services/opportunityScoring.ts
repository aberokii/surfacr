import type { KeywordIntent } from "@/types/keywords";
import type { SurfacrPageTemplate } from "@/shared/surfacr";

// Deterministic 0-100 scores, so the same research always ranks the same way
// and every score can say why.

const INTENT_POINTS: Record<KeywordIntent, number> = {
  commercial: 20,
  transactional: 20,
  informational: 12,
  navigational: 0,
  unknown: 10,
};

export function classifyIntent(query: string): KeywordIntent {
  const text = query.toLowerCase();
  if (
    /\b(vs|versus|alternatives?|best|top|reviews?|compare|pricing)\b/.test(text)
  )
    return "commercial";
  if (/\b(buy|price|cost|discount|coupon|cheap)\b/.test(text))
    return "transactional";
  if (/^(how|what|why|when|which|can|does|is|should)\b/.test(text.trim()))
    return "informational";
  return "unknown";
}

export function pageTemplateFor(query: string): SurfacrPageTemplate {
  const text = ` ${query.toLowerCase().trim()} `;
  if (
    text.includes(" vs ") ||
    text.includes(" vs. ") ||
    text.includes("versus")
  )
    return "comparison";
  if (text.includes("alternative")) return "alternatives";
  if (text.includes(" best ") || text.includes(" top ")) return "best_for";
  if (text.startsWith(" how ")) return "how_to";
  return "answer";
}

function mentionsBrand(query: string, brand: string) {
  const name = brand.trim().toLowerCase();
  return name.length > 1 && query.toLowerCase().includes(name);
}

const clamp = (score: number) => Math.max(0, Math.min(100, Math.round(score)));

interface Scored {
  score: number;
  scoreReason: string;
  intent: KeywordIntent;
  /** A query naming the project's own brand is not worth a page. */
  ownBrand: boolean;
}

export function scoreKeyword(input: {
  query: string;
  volume: number | null;
  difficulty: number | null;
  intent: KeywordIntent | null;
  brand: string;
}): Scored {
  const intent =
    input.intent && input.intent !== "unknown"
      ? input.intent
      : classifyIntent(input.query);
  if (mentionsBrand(input.query, input.brand))
    return {
      score: 0,
      scoreReason: "Names your own brand",
      intent,
      ownBrand: true,
    };
  // Unknown volume (research without a DataForSEO key) scores as a modest
  // ~30 searches a month: neither rewarded nor ruled out.
  const volumePoints =
    input.volume == null
      ? 15
      : Math.min(40, Math.round(Math.log10(input.volume + 1) * 10));
  const difficultyPoints =
    input.difficulty == null ? 15 : Math.round((100 - input.difficulty) * 0.3);
  const reasons = [
    input.volume == null
      ? "volume unknown"
      : `${input.volume.toLocaleString("en-US")} searches/mo`,
    input.difficulty == null ? "difficulty unknown" : `KD ${input.difficulty}`,
    `${intent} intent`,
  ];
  return {
    score: clamp(volumePoints + difficultyPoints + INTENT_POINTS[intent]),
    scoreReason: reasons.join(" - "),
    intent,
    ownBrand: false,
  };
}

export function scorePrompt(input: {
  query: string;
  sourceCount: number;
  ownCited: boolean;
  competitorDomains: string[];
  brandMentioned: boolean;
  brand: string;
}): Scored {
  const intent = classifyIntent(input.query);
  if (mentionsBrand(input.query, input.brand))
    return {
      score: 0,
      scoreReason: "Names your own brand",
      intent,
      ownBrand: true,
    };
  let score = 30;
  const reasons: string[] = [];
  if (input.competitorDomains.length && !input.ownCited) {
    score += 40;
    reasons.push(
      `Competitor cited (${input.competitorDomains.slice(0, 3).join(", ")}), you are not`,
    );
  } else if (input.sourceCount > 0 && !input.ownCited) {
    score += 15;
    reasons.push("AI answer cites other sites, not yours");
  }
  if (input.ownCited) {
    score -= 20;
    reasons.push("You are already cited");
  }
  if (input.brandMentioned) {
    score -= 10;
    reasons.push("Your brand is already mentioned");
  }
  score += INTENT_POINTS[intent] / 2;
  reasons.push(`${intent} intent`);
  return {
    score: clamp(score),
    scoreReason: reasons.join(" - "),
    intent,
    ownBrand: false,
  };
}
