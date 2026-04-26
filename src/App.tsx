import { useState } from "react";
import type { Card, ModeId, ModeMeta } from "./types";
import Trainer from "./components/Trainer";

import slang from "./content/slang.json";
import words from "./content/words.json";
import lists from "./content/usefulLists.json";
import phrases from "./content/phrases.json";

const MODES: Record<ModeId, { meta: ModeMeta; cards: Card[] }> = {
  slang: {
    meta: {
      id: "slang",
      title: "Gírias brasileiras",
      subtitle: "Brazilian slang & street expressions",
      accent: "from-emerald-500/20 to-emerald-500/0",
    },
    cards: slang as Card[],
  },
  words: {
    meta: {
      id: "words",
      title: "Palavras",
      subtitle: "Word memory — nouns with their article",
      accent: "from-sky-500/20 to-sky-500/0",
    },
    cards: words as Card[],
  },
  lists: {
    meta: {
      id: "lists",
      title: "Listas úteis",
      subtitle: "Weekdays, months, time, weights, distance",
      accent: "from-amber-500/20 to-amber-500/0",
    },
    cards: lists as Card[],
  },
  phrases: {
    meta: {
      id: "phrases",
      title: "Frases comuns",
      subtitle: "Greetings, ordering, directions, smalltalk",
      accent: "from-fuchsia-500/20 to-fuchsia-500/0",
    },
    cards: phrases as Card[],
  },
};

export default function App() {
  const [mode, setMode] = useState<ModeId | null>(null);

  return (
    <div className="min-h-full flex flex-col">
      <header className="titlebar h-10 flex items-center justify-center text-xs text-slate-400 border-b border-slate-800/60 bg-slate-950/60 backdrop-blur">
        Portuguese Trainer · NL → PT-BR
      </header>

      {mode === null ? (
        <Home onPick={setMode} />
      ) : (
        <Trainer
          meta={MODES[mode].meta}
          cards={MODES[mode].cards}
          onExit={() => setMode(null)}
        />
      )}
    </div>
  );
}

function Home({ onPick }: { onPick: (m: ModeId) => void }) {
  return (
    <main className="flex-1 px-8 py-10 max-w-5xl mx-auto w-full">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight">Bora treinar.</h1>
        <p className="text-slate-400 mt-2">
          Pick a mode. You'll see the Dutch prompt and type the Brazilian Portuguese.
          No multiple choice. Accents matter.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.values(MODES).map(({ meta, cards }) => (
          <button
            key={meta.id}
            onClick={() => onPick(meta.id)}
            className={`group text-left rounded-2xl border border-slate-800 hover:border-slate-600
                        bg-gradient-to-br ${meta.accent} bg-slate-900/40 hover:bg-slate-900/70
                        transition-colors p-6`}
          >
            <div className="text-xs uppercase tracking-widest text-slate-500 mb-2">
              Mode
            </div>
            <div className="text-2xl font-semibold mb-1">{meta.title}</div>
            <div className="text-slate-400 text-sm mb-6">{meta.subtitle}</div>
            <div className="text-xs text-slate-500">
              {cards.length} cards · click to start →
            </div>
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-600 mt-10">
        Scoring: +10 per correct (streak bonus after 3 in a row), −3 wrong, −5 reveal.
        Scores are saved per mode locally.
      </p>
    </main>
  );
}
