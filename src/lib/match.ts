// Strict matching for self-testing: case-insensitive, whitespace-normalized,
// and tolerant to punctuation differences — but ACCENT-SENSITIVE on letters,
// because in Portuguese the accent often changes meaning (pão ≠ pao, avó ≠ avô).

const PUNCT = /[.,;:!?¡¿"'()\-–—]/g;

function normalize(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(PUNCT, "")
    .replace(/\s+/g, " ");
}

export function isCorrect(input: string, accepted: string[]): boolean {
  const n = normalize(input);
  if (!n) return false;
  return accepted.some((a) => normalize(a) === n);
}

// Returns a per-character diff vs. the closest accepted answer.
// Used to highlight where the user went wrong without giving away the
// answer until they explicitly ask to reveal.
export type DiffPart = { ch: string; ok: boolean };

export function diffAgainstClosest(
  input: string,
  accepted: string[],
): { target: string; parts: DiffPart[] } {
  const target = pickClosest(input, accepted);
  const parts: DiffPart[] = [];
  const a = input;
  const b = target;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const ca = a[i] ?? "";
    const cb = b[i] ?? "";
    parts.push({ ch: ca || "·", ok: ca.toLowerCase() === cb.toLowerCase() && ca !== "" });
  }
  return { target, parts };
}

function pickClosest(input: string, accepted: string[]): string {
  let best = accepted[0];
  let bestScore = -Infinity;
  const n = normalize(input);
  for (const a of accepted) {
    const score = overlapScore(n, normalize(a));
    if (score > bestScore) {
      bestScore = score;
      best = a;
    }
  }
  return best;
}

function overlapScore(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i - Math.abs(a.length - b.length) * 0.1;
}
