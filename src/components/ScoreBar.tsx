import type { Score } from "../lib/score";

export default function ScoreBar({ score }: { score: Score }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-900/40 border border-slate-800 px-5 py-3 text-sm">
      <Stat label="Score" value={score.points} highlight />
      <Stat label="Streak" value={score.streak} suffix={score.streak > 0 ? "🔥" : ""} />
      <Stat label="Best" value={score.bestStreak} />
      <Stat label="✓" value={score.correct} className="text-emerald-400" />
      <Stat label="✗" value={score.wrong} className="text-rose-400" />
      <Stat label="👁" value={score.revealed} className="text-amber-300" />
    </div>
  );
}

function Stat({
  label,
  value,
  suffix,
  className,
  highlight,
}: {
  label: string;
  value: number;
  suffix?: string;
  className?: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col items-center min-w-[3.5rem]">
      <div className="text-[10px] uppercase tracking-widest text-slate-500">
        {label}
      </div>
      <div
        className={`tabular-nums ${
          highlight ? "text-xl font-semibold" : "text-base"
        } ${className ?? ""}`}
      >
        {value}
        {suffix ? ` ${suffix}` : ""}
      </div>
    </div>
  );
}
