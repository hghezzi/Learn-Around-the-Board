// src/surveys.js
// Pre/post survey helpers (pure). Survey and confidence rows are matched to the
// chosen topic/module the same way as board questions.
import { matchesTopicAndModule } from "./tsvBoardBuilder.js";
import { normalizeQuestion, prepareQuestion, checkAnswer } from "./questionFormats.js";

export const SURVEY_QUESTIONS_PER_PLAYER = 10;

const ofType = (rows, type, topic, module) =>
  (rows || []).filter((r) => (r.type || "").trim().toLowerCase() === type && matchesTopicAndModule(r, topic, module));

function shuffled(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * One set of survey questions per player. The pool is shuffled once and each player
 * starts at a different point in it, so players sharing a computer see as few of the
 * same questions as the pool allows (none, when it has playerCount × perPlayer rows).
 * Each set has its own question and option order. The same questions are asked again
 * after the game, reshuffled (reshuffleSurveySets).
 */
export function buildSurveySets(rows, { topic, module, playerCount, perPlayer = SURVEY_QUESTIONS_PER_PLAYER, rng = Math.random }) {
  const pool = shuffled(ofType(rows, "survey", topic, module).map(normalizeQuestion), rng);
  const n = pool.length;
  const size = Math.min(perPlayer, n);
  return Array.from({ length: playerCount }, (_, p) => {
    const start = Math.floor((p * n) / playerCount);
    const picked = Array.from({ length: size }, (_, i) => pool[(start + i) % n]);
    return shuffled(picked, rng).map((q) => prepareQuestion(q, rng));
  });
}

// Undo prepareQuestion: back to the question file's option order.
function unprepareQuestion(q) {
  if (q.format === "order") return Array.isArray(q.correctOrder) ? { ...q, options: [...q.correctOrder] } : q;
  if (!Array.isArray(q.optionOrder)) return q;
  const { optionOrder, ...rest } = q;
  const options = [];
  q.options.forEach((opt, i) => { options[optionOrder[i]] = opt; });
  const out = { ...rest, options };
  if (q.format === "multi") out.answers = (q.answers || []).map((i) => optionOrder[i]).sort((a, b) => a - b);
  else if (q.answer != null) out.answer = optionOrder[q.answer];
  return out;
}

/** The post-game survey: each player's same questions, in a new order with options reshuffled. */
export function reshuffleSurveySets(sets, rng = Math.random) {
  return (sets || []).map((set) => shuffled(set || [], rng).map((q) => prepareQuestion(unprepareQuestion(q), rng)));
}

/** Confidence statements (0–10 sliders), identical for every player. */
export function buildConfidenceQuestions(rows, { topic, module }) {
  return ofType(rows, "confidence", topic, module).map((r, i) => ({ key: r.id || `conf_${i}`, label: r.question }));
}

/**
 * CSV rows for one survey phase. `players` lists the player indexes to include;
 * `sliders[p]` maps confidence keys to 0–10 and `answers[p][i]` is the response to
 * question i of player p's set (null when blank). Scored here, never on a guest device.
 */
export function surveyRows({ phase, players, sliders, answers, questionSets, confidence }) {
  const rows = [];
  for (const p of players) {
    const base = { phase, playerIndex: p, playerLabel: `Player ${p + 1}` };
    (confidence || []).forEach((cfg) => rows.push({ ...base, section: "confidence", questionId: cfg.key, questionPrompt: cfg.label, response: sliders?.[p]?.[cfg.key] ?? 5 }));
    (questionSets[p] || []).forEach((q, qi) => {
      const response = answers?.[p]?.[qi] ?? null;
      const result = checkAnswer(q, response);
      rows.push({
        ...base,
        section: "quiz",
        questionId: q.id || "",
        format: q.format,
        questionPrompt: q.prompt,
        // The option number in the question file (1–4, like correctIndex), not the shuffled position on screen.
        selectedIndex: q.format === "mcq" && response != null ? (q.optionOrder?.[response] ?? response) + 1 : "",
        selectedOption: result.responseText,
        correctAnswer: result.correctText,
        correct: result.correct,
      });
    });
  }
  return rows;
}
