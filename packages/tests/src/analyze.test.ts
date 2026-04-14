import { describe, it, expect } from "vitest";
import { analyze } from "fnsentiment";

describe("analyze", () => {
  describe("basic sentiment", () => {
    it("scores positive text", () => {
      const result = analyze("This is great");
      expect(result.score).toBeGreaterThan(0);
      expect(result.positive.length).toBeGreaterThan(0);
    });

    it("scores negative text", () => {
      const result = analyze("This is terrible");
      expect(result.score).toBeLessThan(0);
      expect(result.negative.length).toBeGreaterThan(0);
    });

    it("handles mixed sentiment as roughly neutral", () => {
      const result = analyze("Great product but terrible service");
      expect(Math.abs(result.score)).toBeLessThanOrEqual(2);
    });
  });

  describe("comparative normalization", () => {
    it("produces similar comparative scores for texts of different length with same sentiment density", () => {
      const short = analyze("good");
      const long = analyze("good good good good good");
      expect(Math.abs(short.comparative - long.comparative)).toBeLessThan(0.5);
    });
  });

  describe("emoji support", () => {
    it("increases score with positive emojis", () => {
      const withoutEmoji = analyze("Love this");
      const withEmoji = analyze("Love this! 😍👍");
      expect(withEmoji.score).toBeGreaterThan(withoutEmoji.score);
    });

    it("decreases score with negative emojis", () => {
      const withoutEmoji = analyze("Hate it");
      const withEmoji = analyze("Hate it 😡👎");
      expect(withEmoji.score).toBeLessThan(withoutEmoji.score);
    });

    it("includes emojis in positive/negative arrays", () => {
      const result = analyze("😍👎");
      expect(result.positive).toContainEqual({ word: "😍", score: 3 });
      expect(result.negative).toContainEqual({ word: "👎", score: -2 });
    });
  });

  describe("negation", () => {
    it("inverts positive words after 'not'", () => {
      const good = analyze("good");
      const notGood = analyze("not good");
      expect(notGood.score).toBeLessThan(good.score);
    });

    it("inverts negative words after 'never'", () => {
      const bad = analyze("bad");
      const neverBad = analyze("never bad");
      expect(neverBad.score).toBeGreaterThan(bad.score);
    });

    it("handles contraction negators", () => {
      const result = analyze("doesn't like");
      expect(result.score).toBeLessThanOrEqual(0);
    });
  });

  describe("extras", () => {
    it("recognizes custom words", () => {
      const result = analyze("florbinate", {
        extras: { florbinate: 4 },
      });
      expect(result.score).toBe(4);
      expect(result.positive).toContainEqual({
        word: "florbinate",
        score: 4,
      });
    });

    it("overrides default lexicon entries", () => {
      const defaultResult = analyze("great");
      const overridden = analyze("great", { extras: { great: -5 } });
      expect(defaultResult.score).toBeGreaterThan(0);
      expect(overridden.score).toBe(-5);
    });
  });

  describe("edge cases", () => {
    it("returns zero for empty string", () => {
      const result = analyze("");
      expect(result.score).toBe(0);
      expect(result.comparative).toBe(0);
      expect(result.positive).toEqual([]);
      expect(result.negative).toEqual([]);
      expect(result.tokens).toEqual([]);
    });

    it("returns zero for all neutral words", () => {
      const result = analyze("the a an is");
      expect(result.score).toBe(0);
    });

    it("handles special characters and numbers", () => {
      const result = analyze("!@#$%^& 12345");
      expect(result.score).toBe(0);
    });

    it("handles text with only emojis", () => {
      const result = analyze("😍😍😍");
      expect(result.score).toBe(9);
      expect(result.tokens).toEqual([]);
    });
  });

  describe("token lists", () => {
    it("populates positive array with correct words and scores", () => {
      const result = analyze("happy and joyful");
      expect(result.positive.length).toBeGreaterThan(0);
      result.positive.forEach((t) => {
        expect(t.score).toBeGreaterThan(0);
        expect(typeof t.word).toBe("string");
      });
    });

    it("populates negative array with correct words and scores", () => {
      const result = analyze("angry and sad");
      expect(result.negative.length).toBeGreaterThan(0);
      result.negative.forEach((t) => {
        expect(t.score).toBeLessThan(0);
        expect(typeof t.word).toBe("string");
      });
    });

    it("returns all tokens from input", () => {
      const result = analyze("hello world");
      expect(result.tokens).toEqual(["hello", "world"]);
    });
  });

  describe("multi-word phrases", () => {
    it("matches multi-word AFINN entries", () => {
      const result = analyze("can't stand");
      expect(result.score).not.toBe(0);
    });

    it("matches 'does not work'", () => {
      const result = analyze("does not work");
      expect(result.score).not.toBe(0);
    });
  });
});
