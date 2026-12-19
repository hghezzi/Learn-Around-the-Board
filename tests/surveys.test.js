import { describe, it, expect } from "vitest";
import { parseTsv } from "../src/tsvParser.js";
import { buildSurveySets, buildConfidenceQuestions, reshuffleSurveySets, surveyRows, SURVEY_QUESTIONS_PER_PLAYER } from "../src/surveys.js";
import { checkAnswer } from "../src/questionFormats.js";
import { DEMO_TSV } from "./helpers.js";

const rows = parseTsv(DEMO_TSV);

describe("buildSurveySets", () => {
  it.each([1, 2, 3, 4])("gives each of %i player(s) a full set of survey questions", (playerCount) => {
    const sets = buildSurveySets(rows, { topic: "16S", module: "QIIME2", playerCount });
    expect(sets).toHaveLength(playerCount);
    sets.forEach((set) => {
      expect(set).toHaveLength(SURVEY_QUESTIONS_PER_PLAYER);
      set.forEach((q) => {
        expect(q.prompt).toBeTruthy();
        expect(Array.isArray(q.options)).toBe(true);
      });
      expect(new Set(set.map((q) => q.id)).size).toBe(set.length); // no repeats within a set
    });
  });

  it("only uses survey rows for the chosen topic and module", () => {
    const extra = [{ id: "other_1", question: "Elsewhere?", option1: "a", option2: "b", correctIndex: "1", type: "survey", bigTopic: "Other", module: "" }];
    const sets = buildSurveySets([...rows, ...extra], { topic: "16S", module: "QIIME2", playerCount: 4, perPlayer: 100 });
    sets.forEach((set) => expect(set.some((q) => q.id === "other_1")).toBe(false));
  });

  it("returns empty sets when the topic has no survey rows", () => {
    const sets = buildSurveySets(rows, { topic: "Nothing here", module: null, playerCount: 3 });
    expect(sets).toEqual([[], [], []]);
  });

  it("is reproducible with a seeded random generator", () => {
    const seeded = () => { let x = 42; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };
    const a = buildSurveySets(rows, { topic: "16S", module: "QIIME2", playerCount: 2, rng: seeded() });
    const b = buildSurveySets(rows, { topic: "16S", module: "QIIME2", playerCount: 2, rng: seeded() });
    expect(a.map((set) => set.map((q) => q.id))).toEqual(b.map((set) => set.map((q) => q.id)));
  });
});

const pool = (n) => Array.from({ length: n }, (_, i) => ({
  id: `s${i}`, question: `Question ${i}?`, option1: `right ${i}`, option2: "w1", option3: "w2", option4: "w3", correctIndex: "1", type: "survey", bigTopic: "T", module: "",
}));
const ids = (set) => set.map((q) => q.id);
const overlap = (a, b) => ids(a).filter((id) => ids(b).includes(id)).length;

describe("survey sets for players sharing a computer", () => {
  it("gives every player different questions when the pool is big enough", () => {
    const sets = buildSurveySets(pool(40), { topic: "T", module: null, playerCount: 4 });
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) expect(overlap(sets[a], sets[b])).toBe(0);
  });

  it("shares questions as evenly as possible when the pool is small, and never repeats a set", () => {
    for (let run = 0; run < 20; run++) {
      const sets = buildSurveySets(pool(20), { topic: "T", module: null, playerCount: 4 });
      const uses = {};
      sets.flat().forEach((q) => { uses[q.id] = (uses[q.id] || 0) + 1; });
      expect(Object.keys(uses)).toHaveLength(20); // every question is used
      expect(Math.max(...Object.values(uses))).toBe(2); // none by more than 2 of the 4 players
      for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) expect(overlap(sets[a], sets[b])).toBeLessThan(10);
    }
  });

  it("shows players with the same questions a different order", () => {
    const sets = buildSurveySets(pool(10), { topic: "T", module: null, playerCount: 4 });
    sets.forEach((set) => expect(set).toHaveLength(10));
    expect(new Set(sets.map((set) => ids(set).join())).size).toBeGreaterThan(1);
  });
});

describe("reshuffleSurveySets (post-game survey)", () => {
  it("keeps each player's questions but changes their order and option order, and still scores right", () => {
    const pre = buildSurveySets(pool(20), { topic: "T", module: null, playerCount: 2 });
    let orderChanged = false;
    for (let run = 0; run < 10; run++) {
      const post = reshuffleSurveySets(pre);
      post.forEach((set, p) => {
        expect([...ids(set)].sort()).toEqual([...ids(pre[p])].sort());
        if (ids(set).join() !== ids(pre[p]).join()) orderChanged = true;
        set.forEach((q) => {
          // The right option is still "right n", and the CSV option number is still 1.
          expect(q.options[q.answer]).toBe(`right ${q.id.slice(1)}`);
          expect(checkAnswer(q, q.answer).correct).toBe(true);
        });
      });
      const rows = surveyRows({ phase: "post", players: [0], answers: [post[0].map((q) => q.answer)], questionSets: post });
      expect(rows.every((r) => r.correct && r.selectedIndex === 1)).toBe(true);
    }
    expect(orderChanged).toBe(true);
  });

  it("reshuffles every answer format without losing the key", () => {
    const sets = buildSurveySets(rows, { topic: "16S", module: "QIIME2", playerCount: 1, perPlayer: 100 });
    const post = reshuffleSurveySets(sets)[0];
    const byId = Object.fromEntries(sets[0].map((q) => [q.id, q]));
    post.forEach((q) => {
      const before = byId[q.id];
      expect(checkAnswer(q, q.format === "multi" ? q.answers : q.answer).correctText).toBe(checkAnswer(before, before.format === "multi" ? before.answers : before.answer).correctText);
    });
  });
});

describe("buildConfidenceQuestions", () => {
  it("returns the demo's confidence statements as slider items", () => {
    const items = buildConfidenceQuestions(rows, { topic: "16S", module: "QIIME2" });
    expect(items).toHaveLength(3);
    items.forEach((item) => {
      expect(item.key).toBeTruthy();
      expect(item.label).toBeTruthy();
    });
  });
});
