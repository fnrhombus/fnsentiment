import { afinn165 } from "./lexicons/afinn165.js";
import { emojiLexicon } from "./lexicons/emoji.js";

export interface AnalyzeOptions {
  extras?: Record<string, number>;
  language?: string;
}

export interface TokenMatch {
  word: string;
  score: number;
}

export interface SentimentResult {
  score: number;
  comparative: number;
  positive: TokenMatch[];
  negative: TokenMatch[];
  tokens: string[];
}

const NEGATORS = new Set([
  "not",
  "no",
  "never",
  "neither",
  "hardly",
  "barely",
  "doesn't",
  "isn't",
  "wasn't",
  "shouldn't",
  "wouldn't",
  "couldn't",
  "won't",
  "can't",
  "don't",
  "didn't",
  "aren't",
  "weren't",
  "haven't",
  "hasn't",
  "hadn't",
]);

const EMOJI_REGEX =
  /[\p{Emoji_Presentation}\p{Extended_Pictographic}](\u{FE0F}|\u{200D}[\p{Emoji_Presentation}\p{Extended_Pictographic}])*/gu;

const TOKEN_REGEX = /[a-zA-Z']+/g;

function extractEmojis(text: string): string[] {
  return [...text.matchAll(EMOJI_REGEX)].map((m) => m[0]);
}

function tokenize(text: string): string[] {
  return [...text.toLowerCase().matchAll(TOKEN_REGEX)].map((m) => m[0]);
}

function buildLexicon(
  extras?: Record<string, number>,
): Record<string, number> {
  if (!extras) return afinn165;
  return { ...afinn165, ...extras };
}

function findMultiWordScore(
  tokens: string[],
  index: number,
  lexicon: Record<string, number>,
): { score: number; length: number } | undefined {
  for (let len = 4; len >= 2; len--) {
    if (index + len > tokens.length) continue;
    const phrase = tokens.slice(index, index + len).join(" ");
    if (phrase in lexicon) {
      return { score: lexicon[phrase], length: len };
    }
  }
  return undefined;
}

export function analyze(
  text: string,
  options?: AnalyzeOptions,
): SentimentResult {
  if (!text) {
    return { score: 0, comparative: 0, positive: [], negative: [], tokens: [] };
  }

  const lexicon = buildLexicon(options?.extras);
  const tokens = tokenize(text);
  const emojis = extractEmojis(text);

  const positive: TokenMatch[] = [];
  const negative: TokenMatch[] = [];
  let score = 0;
  let negate = false;
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];

    const multi = findMultiWordScore(tokens, i, lexicon);
    if (!multi && NEGATORS.has(token)) {
      negate = true;
      i++;
      continue;
    }
    if (multi) {
      const phrase = tokens.slice(i, i + multi.length).join(" ");
      const raw = multi.score;
      const final = negate ? -raw : raw;
      score += final;
      (final > 0 ? positive : final < 0 ? negative : []).push(
        ...(final !== 0 ? [{ word: phrase, score: final }] : []),
      );
      negate = false;
      i += multi.length;
      continue;
    }

    if (token in lexicon) {
      const raw = lexicon[token];
      const final = negate ? -raw : raw;
      score += final;
      if (final > 0) positive.push({ word: token, score: final });
      else if (final < 0) negative.push({ word: token, score: final });
      negate = false;
    } else {
      negate = false;
    }

    i++;
  }

  for (const emoji of emojis) {
    const emojiScore = emojiLexicon[emoji];
    if (emojiScore != null) {
      score += emojiScore;
      if (emojiScore > 0) positive.push({ word: emoji, score: emojiScore });
      else if (emojiScore < 0) negative.push({ word: emoji, score: emojiScore });
    }
  }

  const totalTokens = tokens.length + emojis.length;

  return {
    score,
    comparative: totalTokens > 0 ? score / totalTokens : 0,
    positive,
    negative,
    tokens,
  };
}
