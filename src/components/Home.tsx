import { motion } from "framer-motion";
import type { Screen } from "../types";

export function Home({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 text-center">
      <motion.div
        initial={{ y: -8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="inline-block"
      >
        <div className="text-6xl sm:text-7xl mb-2 animate-bob inline-block">
          🦊
        </div>
      </motion.div>
      <h1 className="font-display text-5xl sm:text-7xl font-bold text-slate-800 leading-none">
        Build It!
      </h1>
      <p className="mt-3 text-lg sm:text-2xl font-semibold text-slate-600">
        Drag, drop, and learn! 🚀
      </p>

      <div className="mt-5 flex flex-wrap gap-2 justify-center">
        <span className="badge">🔓 No login needed</span>
        <span className="badge">🎮 Demo mode</span>
        <span className="badge">💻 Client-side only</span>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <ModeCard
          emoji="🧮"
          title="Math Builder"
          subtitle="Numbers, equations & more"
          gradient="from-amber-300 via-orange-300 to-pink-400"
          onClick={() => onNavigate("math")}
        />
        <ModeCard
          emoji="📚"
          title="English Builder"
          subtitle="Words, sentences & stories"
          gradient="from-sky-300 via-indigo-300 to-purple-400"
          onClick={() => onNavigate("english")}
        />
      </div>

      <button
        onClick={() => onNavigate("manager")}
        className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white/80 border-2 border-slate-200
          px-5 py-3 font-display font-semibold text-slate-700 shadow hover:bg-white transition"
      >
        ✏️ Open Content Manager
      </button>

      <p className="mt-8 text-sm text-slate-500">
        A playful prototype — practice math and English with drag-and-drop puzzles.
      </p>

      <p className="mt-4 text-xs text-slate-400">
        Built by{" "}
        <a
          href="https://github.com/atimothee"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-slate-600 transition-colors"
        >
          Timo
        </a>
      </p>
    </div>
  );
}

function ModeCard({
  emoji,
  title,
  subtitle,
  gradient,
  onClick,
}: {
  emoji: string;
  title: string;
  subtitle: string;
  gradient: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ y: -4, rotate: -0.5 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} text-white
        p-7 sm:p-8 shadow-playful text-left`}
    >
      <div className="text-5xl sm:text-6xl">{emoji}</div>
      <div className="mt-3 font-display text-3xl font-bold drop-shadow">
        {title}
      </div>
      <div className="mt-1 text-base sm:text-lg font-semibold text-white/90">
        {subtitle}
      </div>
      <div className="absolute right-4 bottom-4 text-3xl opacity-80 group-hover:translate-x-1 transition">
        →
      </div>
      <div className="absolute -right-6 -top-6 text-7xl opacity-10 select-none rotate-12">
        {emoji}
      </div>
    </motion.button>
  );
}
