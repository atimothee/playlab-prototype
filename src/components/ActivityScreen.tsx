import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Activity, ActivityMode } from "../types";
import { PuzzleBoard } from "./PuzzleBoard";

export function ActivityScreen({
  mode,
  activities,
  onHome,
  onOpenManager,
}: {
  mode: ActivityMode;
  activities: Activity[];
  onHome: () => void;
  onOpenManager: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  // If activities change (e.g. via Content Manager) keep the index in range.
  useEffect(() => {
    if (index >= activities.length) setIndex(0);
  }, [activities.length, index]);

  const activity = activities[index];

  const headerColor = mode === "math" ? "from-amber-300 to-pink-400" : "from-sky-300 to-purple-400";
  const mascot = mode === "math" ? "🧮" : "📚";

  const onComplete = useMemo(
    () => (correct: boolean) => {
      if (!correct || !activity) return;
      if (!completed[activity.id]) {
        setCompleted((c) => ({ ...c, [activity.id]: true }));
        setScore((s) => s + 1);
      }
    },
    [activity, completed],
  );

  if (!activity) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center">
        <div className="text-6xl mb-3">🐻</div>
        <h2 className="font-display text-3xl font-bold text-slate-800">
          No activities yet!
        </h2>
        <p className="mt-2 text-slate-600">
          Add some {mode === "math" ? "Math" : "English"} puzzles in the Content
          Manager to get started.
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <button onClick={onOpenManager} className="btn-primary">
            ✏️ Open Content Manager
          </button>
          <button onClick={onHome} className="btn-ghost">
            🏠 Back Home
          </button>
        </div>
      </div>
    );
  }

  const progressPct = ((index + 1) / activities.length) * 100;
  const isLast = index === activities.length - 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div
        className={`rounded-3xl bg-gradient-to-r ${headerColor} text-white px-5 py-4 shadow-playful flex flex-wrap items-center gap-3`}
      >
        <button
          onClick={onHome}
          className="rounded-full bg-white/25 hover:bg-white/40 px-3 py-1.5 text-sm font-bold backdrop-blur"
        >
          ← Home
        </button>
        <div className="text-2xl">{mascot}</div>
        <div className="font-display font-bold text-xl">
          {mode === "math" ? "Math Builder" : "English Builder"}
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="badge !bg-white/85">
            ⭐ {score}/{activities.length}
          </span>
          <span className="badge !bg-white/85">
            Puzzle {index + 1} of {activities.length}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-3 rounded-full bg-white/70 overflow-hidden shadow-inner">
        <motion.div
          className="h-full bg-gradient-to-r from-emerald-400 to-sky-400"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
      </div>

      {/* Puzzle */}
      <div className="card mt-5 p-5 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <PuzzleBoard activity={activity} onComplete={onComplete} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom nav */}
      <div className="mt-5 flex flex-wrap gap-3 justify-between">
        <button
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="btn-ghost"
        >
          ← Previous
        </button>
        <div className="flex flex-wrap gap-3">
          <button onClick={onHome} className="btn-ghost">
            🏠 Back Home
          </button>
          <button
            onClick={() => {
              if (isLast) {
                setIndex(0);
              } else {
                setIndex((i) => i + 1);
              }
            }}
            className="btn-primary"
          >
            {isLast ? "🔁 Start Over" : "Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}
