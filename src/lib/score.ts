import type { ModeId } from "../types";

export type Score = {
  points: number;
  correct: number;
  revealed: number;
  wrong: number;
  streak: number;
  bestStreak: number;
};

const KEY = (mode: ModeId) => `pt-trainer:score:${mode}`;

const empty: Score = {
  points: 0,
  correct: 0,
  revealed: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
};

export function loadScore(mode: ModeId): Score {
  try {
    const raw = localStorage.getItem(KEY(mode));
    if (!raw) return { ...empty };
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return { ...empty };
  }
}

export function saveScore(mode: ModeId, score: Score): void {
  localStorage.setItem(KEY(mode), JSON.stringify(score));
}

export function resetScore(mode: ModeId): Score {
  const fresh = { ...empty };
  saveScore(mode, fresh);
  return fresh;
}

// Scoring rules:
//   correct      → +10, +1 streak (bonus +5 per streak step beyond 3)
//   wrong submit → -3, streak resets
//   revealed     → -5, streak resets
export function applyCorrect(s: Score): Score {
  const streak = s.streak + 1;
  const bonus = streak > 3 ? (streak - 3) * 5 : 0;
  return {
    ...s,
    points: s.points + 10 + bonus,
    correct: s.correct + 1,
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
  };
}

export function applyWrong(s: Score): Score {
  return { ...s, points: s.points - 3, wrong: s.wrong + 1, streak: 0 };
}

export function applyReveal(s: Score): Score {
  return { ...s, points: s.points - 5, revealed: s.revealed + 1, streak: 0 };
}
