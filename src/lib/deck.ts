import type { Card } from "../types";

// Fisher–Yates shuffle returning a fresh array.
export function shuffle<T>(arr: readonly T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// A simple "deck" iterator: when exhausted, reshuffle (avoiding the last card
// at the seam so you don't see the same prompt twice in a row).
export class Deck {
  private order: Card[];
  private idx = 0;

  constructor(private readonly source: Card[]) {
    if (source.length === 0) {
      throw new Error("Deck constructed with empty source");
    }
    this.order = shuffle(source);
  }

  current(): Card {
    return this.order[this.idx];
  }

  next(): Card {
    if (this.idx + 1 >= this.order.length) {
      const last = this.order[this.idx];
      let reshuffled = shuffle(this.source);
      if (this.source.length > 1 && reshuffled[0] === last) {
        // swap to avoid back-to-back repeat
        [reshuffled[0], reshuffled[1]] = [reshuffled[1], reshuffled[0]];
      }
      this.order = reshuffled;
      this.idx = 0;
    } else {
      this.idx += 1;
    }
    return this.current();
  }
}
