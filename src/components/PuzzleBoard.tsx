import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { motion, AnimatePresence } from "framer-motion";
import type { Activity, Tile } from "../types";
import { celebrate } from "./Confetti";

type Placement = Record<string, string>; // tileId -> zoneId
type Status = "idle" | "correct" | "incorrect";

const TRAY_ID = "__tray__";

function isCorrect(activity: Activity, placement: Placement): boolean {
  if (activity.type === "single-drop") {
    const zone = activity.dropZones[0];
    if (!zone) return false;
    const placed = Object.entries(placement).find(([, z]) => z === zone.id);
    if (!placed) return false;
    return zone.correctTileIds.includes(placed[0]);
  }
  if (activity.type === "sequence") {
    // Each zone must contain exactly its expected tile (one tile per zone).
    return activity.dropZones.every((zone) => {
      const expected = zone.correctTileIds[0];
      const placed = Object.entries(placement)
        .filter(([, z]) => z === zone.id)
        .map(([t]) => t);
      return placed.length === 1 && placed[0] === expected;
    });
  }
  // sort: every tile must be in some zone, and in the right zone.
  if (activity.type === "sort") {
    if (Object.keys(placement).length !== activity.tiles.length) return false;
    return activity.tiles.every((t) => {
      const zoneId = placement[t.id];
      if (!zoneId) return false;
      const zone = activity.dropZones.find((z) => z.id === zoneId);
      return !!zone && zone.correctTileIds.includes(t.id);
    });
  }
  return false;
}

function DraggableTile({
  tile,
  disabled,
  size = "md",
}: {
  tile: Tile;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: tile.id,
    data: { tile },
    disabled,
  });
  const sizeClass =
    size === "lg"
      ? "px-6 py-4 text-2xl"
      : size === "sm"
        ? "px-3 py-2 text-base"
        : "px-5 py-3 text-xl";
  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      disabled={disabled}
      className={`${sizeClass} font-display font-bold rounded-2xl bg-white text-slate-800 shadow-tile
        border-2 border-slate-200 cursor-grab active:cursor-grabbing select-none
        hover:-translate-y-0.5 transition-transform touch-none
        ${isDragging ? "opacity-30" : ""} ${disabled ? "opacity-60" : ""}`}
      aria-label={`Tile ${tile.label}`}
    >
      {tile.label}
    </button>
  );
}

function DropZone({
  zoneId,
  label,
  children,
  empty,
  highlight,
  vertical,
}: {
  zoneId: string;
  label?: string;
  children?: React.ReactNode;
  empty?: boolean;
  highlight?: "correct" | "incorrect" | null;
  vertical?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: zoneId });
  const ring =
    highlight === "correct"
      ? "border-emerald-400 bg-emerald-50"
      : highlight === "incorrect"
        ? "border-rose-400 bg-rose-50"
        : isOver
          ? "border-sky-400 bg-sky-50"
          : "border-slate-300 bg-white/60";
  return (
    <div
      ref={setNodeRef}
      className={`rounded-3xl border-4 border-dashed ${ring} p-3 min-h-[88px] transition-colors`}
    >
      {label && (
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
          {label}
        </div>
      )}
      <div
        className={`flex ${vertical ? "flex-col" : "flex-row flex-wrap"} gap-2 items-center justify-center min-h-[56px]`}
      >
        {empty ? (
          <span className="text-slate-400 italic">drop here</span>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export function PuzzleBoard({
  activity,
  onComplete,
}: {
  activity: Activity;
  onComplete?: (correct: boolean) => void;
}) {
  const [placement, setPlacement] = useState<Placement>({});
  const [status, setStatus] = useState<Status>("idle");
  const [activeTile, setActiveTile] = useState<Tile | null>(null);

  // Reset placement whenever the activity changes.
  useEffect(() => {
    setPlacement({});
    setStatus("idle");
  }, [activity.id]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 120, tolerance: 6 },
    }),
    useSensor(KeyboardSensor),
  );

  const tilesById = useMemo(
    () => Object.fromEntries(activity.tiles.map((t) => [t.id, t])),
    [activity.tiles],
  );

  const tilesInTray = activity.tiles.filter((t) => !placement[t.id]);
  const tilesByZone: Record<string, Tile[]> = useMemo(() => {
    const map: Record<string, Tile[]> = {};
    for (const z of activity.dropZones) map[z.id] = [];
    for (const [tid, zid] of Object.entries(placement)) {
      const tile = tilesById[tid];
      if (tile && map[zid]) map[zid].push(tile);
    }
    return map;
  }, [placement, activity.dropZones, tilesById]);

  const onDragStart = (e: DragStartEvent) => {
    const tile = (e.active.data.current as { tile?: Tile } | undefined)?.tile;
    setActiveTile(tile ?? null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    setActiveTile(null);
    if (status !== "idle") setStatus("idle");
    const tileId = String(e.active.id);
    const overId = e.over ? String(e.over.id) : null;
    if (!overId) return;

    if (overId === TRAY_ID) {
      setPlacement((p) => {
        const next = { ...p };
        delete next[tileId];
        return next;
      });
      return;
    }

    // For single-drop and sequence, only one tile per zone — bump the existing one.
    const isExclusive =
      activity.type === "single-drop" || activity.type === "sequence";

    setPlacement((prev) => {
      const next = { ...prev };
      if (isExclusive) {
        for (const [t, z] of Object.entries(next)) {
          if (z === overId) delete next[t];
        }
      }
      next[tileId] = overId;
      return next;
    });
  };

  const allPlaced =
    activity.type === "sort"
      ? tilesInTray.length === 0
      : activity.dropZones.every((z) => tilesByZone[z.id]?.length > 0);

  const check = () => {
    const correct = isCorrect(activity, placement);
    setStatus(correct ? "correct" : "incorrect");
    if (correct) {
      celebrate();
      onComplete?.(true);
    }
  };

  const reset = () => {
    setPlacement({});
    setStatus("idle");
  };

  // Render helpers ----------------------------------------------------------

  const renderTile = (t: Tile, sizeOverride?: "sm" | "md" | "lg") => (
    <motion.div
      key={t.id}
      layout
      layoutId={`tile-${t.id}`}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.6, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
    >
      <DraggableTile tile={t} size={sizeOverride ?? "md"} />
    </motion.div>
  );

  const zoneHighlight = (zoneId: string): "correct" | "incorrect" | null => {
    if (status === "idle") return null;
    if (activity.type === "single-drop") {
      return status;
    }
    if (activity.type === "sequence") {
      const zone = activity.dropZones.find((z) => z.id === zoneId)!;
      const tiles = tilesByZone[zoneId];
      if (!tiles?.length) return null;
      return tiles[0].id === zone.correctTileIds[0] ? "correct" : "incorrect";
    }
    if (activity.type === "sort") {
      const zone = activity.dropZones.find((z) => z.id === zoneId)!;
      const tiles = tilesByZone[zoneId];
      if (!tiles?.length) return null;
      const allCorrect = tiles.every((t) =>
        zone.correctTileIds.includes(t.id),
      );
      return allCorrect ? "correct" : "incorrect";
    }
    return null;
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      {/* Prompt */}
      <div className="text-center mb-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
          {activity.title}
        </h2>
        <p className="mt-2 text-lg sm:text-xl text-slate-600 font-semibold whitespace-pre-wrap">
          {activity.prompt}
        </p>
      </div>

      {/* Drop zones */}
      <div className="mb-6">
        {activity.type === "single-drop" && (
          <div className="flex justify-center">
            <div className="w-44">
              <DropZone
                zoneId={activity.dropZones[0].id}
                highlight={zoneHighlight(activity.dropZones[0].id)}
                empty={!tilesByZone[activity.dropZones[0].id]?.length}
              >
                <AnimatePresence>
                  {tilesByZone[activity.dropZones[0].id]?.map((t) =>
                    renderTile(t, "lg"),
                  )}
                </AnimatePresence>
              </DropZone>
            </div>
          </div>
        )}

        {activity.type === "sequence" && (
          <div className="flex flex-wrap gap-3 justify-center">
            {activity.dropZones.map((z) => (
              <div key={z.id} className="min-w-[110px] flex-1 max-w-[260px]">
                <DropZone
                  zoneId={z.id}
                  label={z.label}
                  highlight={zoneHighlight(z.id)}
                  empty={!tilesByZone[z.id]?.length}
                >
                  <AnimatePresence>
                    {tilesByZone[z.id]?.map((t) => renderTile(t))}
                  </AnimatePresence>
                </DropZone>
              </div>
            ))}
          </div>
        )}

        {activity.type === "sort" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activity.dropZones.map((z) => (
              <DropZone
                key={z.id}
                zoneId={z.id}
                label={z.label}
                highlight={zoneHighlight(z.id)}
                empty={!tilesByZone[z.id]?.length}
                vertical={false}
              >
                <AnimatePresence>
                  {tilesByZone[z.id]?.map((t) => renderTile(t, "sm"))}
                </AnimatePresence>
              </DropZone>
            ))}
          </div>
        )}
      </div>

      {/* Tile tray */}
      <TileTray>
        <AnimatePresence>{tilesInTray.map((t) => renderTile(t))}</AnimatePresence>
      </TileTray>

      {/* Feedback */}
      <Feedback status={status} explanation={activity.explanation} />

      {/* Action buttons */}
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <button
          className="btn-success"
          onClick={check}
          disabled={!allPlaced || status === "correct"}
        >
          ✅ Check Answer
        </button>
        <button className="btn-ghost" onClick={reset}>
          🔄 Reset Puzzle
        </button>
      </div>

      <DragOverlay>
        {activeTile && (
          <div className="px-5 py-3 text-xl font-display font-bold rounded-2xl bg-yellow-200 text-slate-900 shadow-2xl border-2 border-yellow-300 rotate-3">
            {activeTile.label}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

function TileTray({ children }: { children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: TRAY_ID });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-3xl border-2 border-dashed p-4 min-h-[88px] transition-colors
        ${isOver ? "border-sky-400 bg-sky-50/80" : "border-slate-200 bg-white/60"}`}
    >
      <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
        Tiles — drag me!
      </div>
      <div className="flex flex-wrap gap-3 items-center justify-center min-h-[56px]">
        {children}
      </div>
    </div>
  );
}

function Feedback({
  status,
  explanation,
}: {
  status: Status;
  explanation?: string;
}) {
  return (
    <AnimatePresence mode="wait">
      {status === "correct" && (
        <motion.div
          key="ok"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mt-6 rounded-2xl bg-emerald-100 border-2 border-emerald-300 px-4 py-3 text-emerald-800 text-center"
        >
          <div className="text-2xl font-display font-bold">🎉 Great job!</div>
          {explanation && <div className="text-sm mt-1">{explanation}</div>}
        </motion.div>
      )}
      {status === "incorrect" && (
        <motion.div
          key="bad"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ x: { duration: 0.4 } }}
          className="mt-6 rounded-2xl bg-amber-100 border-2 border-amber-300 px-4 py-3 text-amber-800 text-center"
        >
          <div className="text-2xl font-display font-bold">
            🤔 Almost there — try again!
          </div>
          <div className="text-sm mt-1">
            Tap any tile and drag it to a different spot.
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
