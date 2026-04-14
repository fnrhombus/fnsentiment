# fnsentiment

[![npm version](https://img.shields.io/npm/v/fnsentiment)](https://www.npmjs.com/package/fnsentiment)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-first-blue)](https://www.typescriptlang.org/)

TypeScript-first sentiment analysis with AFINN-165 lexicon and emoji support.

## Why this exists

The popular [`sentiment`](https://www.npmjs.com/package/sentiment) package (122K weekly downloads) is abandoned — no updates since 2020, no TypeScript types, no ESM support, and no emoji recognition. `fnsentiment` is a modern drop-in alternative built from the ground up:

- **TypeScript-first** with full type declarations
- **ESM + CJS** dual publish
- **Zero runtime dependencies** (AFINN-165 lexicon bundled)
- **Emoji sentiment** recognition (100+ emojis scored)
- **Negation handling** ("not good" scores negative)
- **Multi-word phrase matching** from AFINN-165
- **Custom lexicon extensions** via the `extras` option

## Install

```bash
npm install fnsentiment
# or
pnpm add fnsentiment
# or
yarn add fnsentiment
```

## Quick start

```typescript
import { analyze } from "fnsentiment";

// Positive
analyze("This product is absolutely wonderful");
// { score: 4, comparative: 0.8, positive: [{ word: "wonderful", score: 4 }], ... }

// Negative
analyze("Terrible experience, totally disappointing");
// { score: -6, comparative: -1.2, negative: [...], ... }

// Emoji support
analyze("Love this! 😍👍");
// Emojis add to the score — 😍 (+3), 👍 (+2)

// Custom lexicon
analyze("The florbinator is mass", {
  extras: { florbinator: 5, mass: 3 },
});
// Custom words are recognized and scored

// Negation
analyze("not good");
// "not" inverts the score of "good" → negative result
```

## API

### `analyze(text: string, options?: AnalyzeOptions): SentimentResult`

Analyzes the sentiment of the given text.

#### `AnalyzeOptions`

| Property   | Type                     | Default | Description                                      |
| ---------- | ------------------------ | ------- | ------------------------------------------------ |
| `extras`   | `Record<string, number>` | —       | Additional words with scores (-5 to +5). Overrides default lexicon entries. |
| `language` | `string`                 | `"en"`  | Language code (v1 only supports English).        |

#### `SentimentResult`

| Property      | Type           | Description                                         |
| ------------- | -------------- | --------------------------------------------------- |
| `score`       | `number`       | Sum of all matched word/emoji scores.               |
| `comparative` | `number`       | Normalized score: `score / total tokens`.           |
| `positive`    | `TokenMatch[]` | Words/emojis that scored positive.                  |
| `negative`    | `TokenMatch[]` | Words/emojis that scored negative.                  |
| `tokens`      | `string[]`     | All text tokens extracted from input (no emojis).   |

#### `TokenMatch`

| Property | Type     | Description              |
| -------- | -------- | ------------------------ |
| `word`   | `string` | The matched word/emoji.  |
| `score`  | `number` | Its sentiment score.     |

## How scoring works

fnsentiment uses the [AFINN-165](https://github.com/fnielsen/afinn) word list — 3,382 English words and phrases rated from -5 (most negative) to +5 (most positive), created by Finn Arup Nielsen.

The algorithm:
1. Tokenizes input into words (lowercased) and extracts emoji characters
2. Matches multi-word phrases first (e.g., "can't stand"), then individual words
3. Applies negation: words preceded by "not", "never", "hardly", etc. have their score inverted
4. Sums all scores to produce the final `score`; divides by token count for `comparative`

## Comparison

| Feature             | fnsentiment | sentiment | natural | wink-sentiment |
| ------------------- | :---------: | :-------: | :-----: | :------------: |
| TypeScript types     | ✅ built-in | ❌        | ❌      | ❌             |
| ESM support          | ✅          | ❌        | ❌      | ❌             |
| Emoji sentiment      | ✅          | ❌        | ❌      | ❌             |
| Negation handling    | ✅          | ✅        | ❌      | ✅             |
| Multi-word phrases   | ✅          | ✅        | ❌      | ✅             |
| Zero dependencies    | ✅          | ✅        | ❌      | ✅             |
| Actively maintained  | ✅          | ❌        | ⚠️      | ⚠️             |
| AFINN-165 lexicon    | ✅          | ✅        | ❌      | ✅             |

## License

MIT
