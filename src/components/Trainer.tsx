import { useEffect, useMemo, useRef, useState } from "react";
import type { Card, ModeMeta } from "../types";
import { Deck } from "../lib/deck";
import { diffAgainstClosest, isCorrect } from "../lib/match";
import {
  applyCorrect,
  applyReveal,
  applyWrong,
  loadScore,
  resetScore,
  saveScore,
  type Score,
} from "../lib/score";
import { loadAutoSpeak, saveAutoSpeak, speak } from "../lib/speech";
import ScoreBar from "./ScoreBar";

type Status =
  | { kind: "idle" }
  | { kind: "wrong"; input: string; target: string }
  | { kind: "revealed" }
  | { kind: "correct" };

export default function Trainer({
  meta,
  cards,
  onExit,
}: {
  meta: ModeMeta;
  cards: Card[];
  onExit: () => void;
}) {
  const deck = useMemo(() => new Deck(cards), [cards]);
  const [card, setCard] = useState<Card>(() => deck.current());
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [score, setScore] = useState<Score>(() => loadScore(meta.id));
  const [shakeTick, setShakeTick] = useState(0);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => loadAutoSpeak());
  const inputRef = useRef<HTMLInputElement>(null);

  function toggleAutoSpeak() {
    setAutoSpeak((prev) => {
      const next = !prev;
      saveAutoSpeak(next);
      return next;
    });
  }

  function autoSay(text: string) {
    if (autoSpeak) void speak(text);
  }

  useEffect(() => {
    inputRef.current?.focus();
  }, [card, status.kind]);

  function commit(next: Score) {
    saveScore(meta.id, next);
    setScore(next);
  }

  function submit() {
    const value = input;
    if (!value.trim()) return;

    // After reveal: must type a correct answer to advance — no further score change
    // either way (the −5 was already taken). Wrong attempts just shake.
    if (status.kind === "revealed") {
      if (isCorrect(value, card.pt)) {
        autoSay(card.pt[0]);
        setStatus({ kind: "correct" });
        setTimeout(advance, 700);
      } else {
        setShakeTick((n) => n + 1);
      }
      return;
    }

    if (isCorrect(value, card.pt)) {
      commit(applyCorrect(score));
      autoSay(card.pt[0]);
      setStatus({ kind: "correct" });
      setTimeout(advance, 700);
    } else {
      const { target } = diffAgainstClosest(value, card.pt);
      commit(applyWrong(score));
      setStatus({ kind: "wrong", input: value, target });
    }
  }

  function reveal() {
    if (status.kind === "revealed") return;
    commit(applyReveal(score));
    autoSay(card.pt[0]);
    setStatus({ kind: "revealed" });
    setInput("");
  }

  function advance() {
    setCard(deck.next());
    setInput("");
    setStatus({ kind: "idle" });
  }

  function tryAgain() {
    setStatus({ kind: "idle" });
    setInput("");
    inputRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      reveal();
    } else if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onExit();
    }
  }

  return (
    <main className={`flex-1 bg-gradient-to-b ${meta.accent}`}>
      <div className="max-w-3xl mx-auto px-8 py-8 w-full flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <button
            onClick={onExit}
            className="text-sm text-slate-400 hover:text-slate-100"
          >
            ← Modes
          </button>
          <div className="text-xs text-slate-500">
            {meta.title} · {cards.length} cards
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleAutoSpeak}
              className={`text-xs px-2 py-1 rounded-md border ${
                autoSpeak
                  ? "border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/30"
                  : "border-slate-700 text-slate-500 hover:text-slate-300"
              }`}
              title="Speak the answer automatically on reveal and on correct"
            >
              {autoSpeak ? "Auto 🔊" : "Auto 🔇"}
            </button>
            <button
              onClick={() => setScore(resetScore(meta.id))}
              className="text-xs text-slate-500 hover:text-slate-300"
              title="Reset score for this mode"
            >
              reset score
            </button>
          </div>
        </div>

        <ScoreBar score={score} />

        <Prompt card={card} category={card.category} />

        <Input
          inputRef={inputRef}
          value={input}
          onChange={setInput}
          onKeyDown={onKeyDown}
          status={status}
          shakeTick={shakeTick}
          disabled={status.kind === "correct"}
        />

        <Feedback status={status} card={card} />

        <Controls
          status={status}
          onSubmit={submit}
          onReveal={reveal}
          onNext={advance}
          onTryAgain={tryAgain}
        />

        <p className="text-xs text-slate-600 text-center mt-2">
          Enter = submit · ⌘/Ctrl + Enter = reveal · Esc = back
        </p>
      </div>
    </main>
  );
}

function Prompt({ card, category }: { card: Card; category?: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 px-8 py-10 text-center">
      {category && (
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">
          {category}
        </div>
      )}
      <div className="text-xs uppercase tracking-widest text-slate-500 mb-3">
        Nederlands
      </div>
      <div className="text-3xl font-medium leading-snug">{card.nl}</div>
    </div>
  );
}

function Input({
  inputRef,
  value,
  onChange,
  onKeyDown,
  status,
  shakeTick,
  disabled,
}: {
  inputRef: React.RefObject<HTMLInputElement>;
  value: string;
  onChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  status: Status;
  shakeTick: number;
  disabled: boolean;
}) {
  const ring =
    status.kind === "correct"
      ? "ring-emerald-500/70"
      : status.kind === "wrong"
        ? "ring-rose-500/70"
        : status.kind === "revealed"
          ? "ring-amber-500/50 focus-within:ring-amber-400/70"
          : "ring-slate-700 focus-within:ring-slate-500";

  const placeholder =
    status.kind === "revealed"
      ? "Type the answer to continue…"
      : "Português brasileiro…";

  return (
    <div
      key={`shake-${shakeTick}`}
      className={`rounded-xl bg-slate-900/60 ring-1 ${ring} ${
        status.kind === "wrong" || shakeTick > 0 ? "shake" : ""
      }`}
    >
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={disabled}
        autoFocus
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        placeholder={placeholder}
        className="w-full bg-transparent px-5 py-4 text-xl outline-none placeholder:text-slate-600 disabled:opacity-60"
      />
    </div>
  );
}

function Feedback({ status, card }: { status: Status; card: Card }) {
  if (status.kind === "idle") return <Spacer />;

  if (status.kind === "correct") {
    return (
      <div className="text-emerald-400 text-center pop">
        ✓ Isso aí! <span className="text-emerald-200/70">Boa.</span>
      </div>
    );
  }

  if (status.kind === "wrong") {
    return (
      <div className="rounded-xl border border-rose-900/50 bg-rose-950/30 px-5 py-4 text-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="text-rose-300">Not quite. Compare:</div>
          <SpeakBtn text={status.target} title="Hear the closest answer" />
        </div>
        <DiffView input={status.input} target={status.target} />
        <div className="text-slate-500 mt-3 text-xs">
          Try again, or hit <kbd>⌘↵</kbd> to reveal.
        </div>
      </div>
    );
  }

  // revealed
  return (
    <div className="rounded-xl border border-amber-900/50 bg-amber-950/20 px-5 py-4">
      <div className="flex items-baseline justify-between mb-2">
        <div className="text-xs uppercase tracking-widest text-amber-300/80">
          Resposta
        </div>
        <div className="text-xs text-amber-200/70">
          Type it below to continue ↓
        </div>
      </div>
      <ul className="space-y-1 text-lg">
        {card.pt.map((p) => (
          <li key={p} className="flex items-center gap-2">
            <span>· {p}</span>
            <SpeakBtn text={p} title={`Hear "${p}"`} />
          </li>
        ))}
      </ul>
      {card.note && <div className="text-xs text-amber-200/60 mt-3">{card.note}</div>}
    </div>
  );
}

function SpeakBtn({ text, title }: { text: string; title?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        void speak(text);
      }}
      title={title ?? "Listen"}
      className="inline-flex items-center justify-center w-7 h-7 rounded-md
                 text-slate-400 hover:text-slate-100 hover:bg-slate-800/60
                 transition-colors"
      aria-label={title ?? "Listen"}
    >
      <SpeakerIcon />
    </button>
  );
}

function SpeakerIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function DiffView({ input, target }: { input: string; target: string }) {
  return (
    <div className="space-y-2 font-mono text-base">
      <div>
        <span className="text-slate-500 mr-2 text-xs">you</span>
        {Array.from(input).map((ch, i) => {
          const ok = (target[i] ?? "").toLowerCase() === ch.toLowerCase() && ch !== "";
          return (
            <span
              key={i}
              className={ok ? "text-slate-200" : "text-rose-400 underline decoration-rose-500/60"}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div className="text-slate-600">
        <span className="text-slate-500 mr-2 text-xs">try</span>
        {Array.from(target).map((ch, i) => {
          const ok = (input[i] ?? "").toLowerCase() === ch.toLowerCase();
          return (
            <span key={i} className={ok ? "text-slate-600" : "text-slate-300"}>
              {ok ? "·" : "_"}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Spacer() {
  return <div className="h-10" />;
}

function Controls({
  status,
  onSubmit,
  onReveal,
  onNext,
  onTryAgain,
}: {
  status: Status;
  onSubmit: () => void;
  onReveal: () => void;
  onNext: () => void;
  onTryAgain: () => void;
}) {
  if (status.kind === "correct") return <div className="h-10" />;

  if (status.kind === "wrong") {
    return (
      <div className="flex gap-3 justify-center">
        <button
          onClick={onTryAgain}
          className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100"
        >
          Try again
        </button>
        <button
          onClick={onReveal}
          className="px-5 py-2 rounded-lg bg-amber-900/40 hover:bg-amber-800/60 text-amber-200"
        >
          Reveal (−5)
        </button>
        <button
          onClick={onNext}
          className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300"
        >
          Skip →
        </button>
      </div>
    );
  }

  if (status.kind === "revealed") {
    return (
      <div className="flex justify-center">
        <button
          onClick={onSubmit}
          className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
        >
          Check (↵)
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-3 justify-center">
      <button
        onClick={onSubmit}
        className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
      >
        Check (↵)
      </button>
      <button
        onClick={onReveal}
        className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
        title="Reveal answer (-5 points)"
      >
        I don't know (−5)
      </button>
    </div>
  );
}
