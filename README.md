# fnsentiment

**Know how your text feels. No neural network required.**

[![npm version](https://img.shields.io/npm/v/fnsentiment)](https://www.npmjs.com/package/fnsentiment)
[![bundle size](https://img.shields.io/bundlephobia/minzip/fnsentiment)](https://bundlephobia.com/package/fnsentiment)
[![license](https://img.shields.io/npm/l/fnsentiment)](./LICENSE)

```ts
import { analyze } from "fnsentiment";

analyze("This product is absolutely wonderful");
// => { score: 4, comparative: 0.8, positive: [{ word: "wonderful", score: 4 }], ... }

analyze("Love this! 😍👍");
// => emojis contribute: 😍 (+3), 👍 (+2)

analyze("not good");
// => negation detected — "good" becomes negative
```

AFINN-165 lexicon + emoji + negation. Zero dependencies. TypeScript-first. ESM + CJS.

---

## The problem

[`sentiment`](https://www.npmjs.com/package/sentiment) has 122K weekly downloads and hasn't been touched since 2020. No TypeScript, no ESM, no emoji support. If someone tweets "this is great 🎉👍" your analyzer shrugs at the best part.

**fnsentiment** handles the whole sentence — words, phrases, emoji, and negation — out of the box.

## What it catches

```ts
// Positive text
analyze("This product is absolutely wonderful");
// score: 4, comparative: 0.8

// Negative text
analyze("Terrible experience, totally disappointing");
// score: -6, comparative: -1.2

// Emoji boost the score
analyze("Great job! 🎉👍");
// 🎉 and 👍 each add to the total

// Negation flips the sign
analyze("not good");         // negative
analyze("hardly impressive"); // negative

// Multi-word phrases from AFINN-165
analyze("I can't stand this"); // "can't stand" matched as a phrase

// Custom vocabulary
analyze("The API is blazingly fast", {
  extras: { blazingly: 3, fast: 2 },
});
```

Full API details on the [wiki](https://github.com/fnrhombus/fnsentiment/wiki).

## How it works

1. Tokenize text into words and extract emoji
2. Match multi-word phrases first (e.g., "can't stand"), then individual words
3. Apply negation — "not", "never", "hardly", "barely" flip the next scored word
4. Look up emoji in a curated 100+ emoji sentiment table
5. Sum the scores, divide by token count for `comparative`

Under the hood it's the [AFINN-165](https://github.com/fnielsen/afinn) word list — 3,382 English words rated -5 to +5 by Finn Årup Nielsen. Not as fancy as a transformer model, but deterministic, fast, and runs anywhere without a GPU.

## Comparison

| | fnsentiment | sentiment | natural | wink-sentiment |
|---|---|---|---|---|
| TypeScript | native | no | no | no |
| ESM + CJS | yes | no | no | no |
| Emoji | **yes** | no | no | no |
| Negation | yes | yes | no | yes |
| Multi-word phrases | yes | yes | no | yes |
| Zero deps | yes | yes | no | yes |
| Maintained | yes | abandoned | stale | stale |

## Install

```bash
npm install fnsentiment
pnpm add fnsentiment
```

Requires Node 20+. Works in all modern browsers.

## Support

- **[GitHub Sponsors](https://github.com/sponsors/fnrhombus)**
- **[Buy Me a Coffee](https://buymeacoffee.com/fnrhombus)**

## License

MIT © [fnrhombus](https://github.com/fnrhombus)
