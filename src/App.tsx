import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Screen } from "./types";
import { useActivities } from "./useActivities";
import { Home } from "./components/Home";
import { ActivityScreen } from "./components/ActivityScreen";
import { ContentManager } from "./components/ContentManager";

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const { activities, byMode, upsert, remove, resetToStarter } = useActivities();

  return (
    <div className="min-h-screen font-body text-slate-800">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          {screen === "home" && <Home onNavigate={setScreen} />}
          {screen === "math" && (
            <ActivityScreen
              mode="math"
              activities={byMode.math}
              onHome={() => setScreen("home")}
              onOpenManager={() => setScreen("manager")}
            />
          )}
          {screen === "english" && (
            <ActivityScreen
              mode="english"
              activities={byMode.english}
              onHome={() => setScreen("home")}
              onOpenManager={() => setScreen("manager")}
            />
          )}
          {screen === "manager" && (
            <ContentManager
              activities={activities}
              onUpsert={upsert}
              onRemove={remove}
              onReset={resetToStarter}
              onHome={() => setScreen("home")}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
