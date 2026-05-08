import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type {
  Activity,
  ActivityMode,
  ActivityType,
  DropZone,
  Tile,
} from "../types";

type Props = {
  activities: Activity[];
  onUpsert: (a: Activity) => void;
  onRemove: (id: string) => void;
  onReset: () => void;
  onHome: () => void;
};

const newId = () => `a-${Math.random().toString(36).slice(2, 9)}`;

function blankActivity(mode: ActivityMode, type: ActivityType): Activity {
  if (type === "single-drop") {
    return {
      id: newId(),
      mode,
      type,
      title: "New Activity",
      prompt: "Drop the answer in the blank.",
      tiles: [],
      dropZones: [{ id: "blank", label: "?", correctTileIds: [] }],
    };
  }
  if (type === "sequence") {
    return {
      id: newId(),
      mode,
      type,
      title: "New Sequence",
      prompt: "Put the tiles in order.",
      tiles: [],
      dropZones: [],
    };
  }
  return {
    id: newId(),
    mode,
    type,
    title: "New Sort",
    prompt: "Sort tiles into the right buckets.",
    tiles: [],
    dropZones: [],
  };
}

export function ContentManager({
  activities,
  onUpsert,
  onRemove,
  onReset,
  onHome,
}: Props) {
  const [mode, setMode] = useState<ActivityMode>("math");
  const [editing, setEditing] = useState<Activity | null>(null);

  const list = activities.filter((a) => a.mode === mode);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <button onClick={onHome} className="btn-ghost">
          ← Home
        </button>
        <h1 className="font-display text-3xl font-bold text-slate-800">
          ✏️ Content Manager
        </h1>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            className="btn-ghost"
            onClick={() => {
              if (
                confirm(
                  "Reset to starter content? This will replace all activities.",
                )
              ) {
                onReset();
                setEditing(null);
              }
            }}
          >
            🔄 Reset to starter
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-yellow-100 border-2 border-yellow-300 px-4 py-3 text-yellow-900 mb-4 text-sm">
        💡 Demo content is stored locally in your browser. Refreshing keeps
        your changes; clearing browser storage removes them.
      </div>

      <div className="flex gap-2 mb-4">
        <ModeTab active={mode === "math"} onClick={() => setMode("math")}>
          🧮 Math
        </ModeTab>
        <ModeTab active={mode === "english"} onClick={() => setMode("english")}>
          📚 English
        </ModeTab>
        <div className="ml-auto flex gap-2">
          <NewButton
            label="+ Single-drop"
            onClick={() => setEditing(blankActivity(mode, "single-drop"))}
          />
          <NewButton
            label="+ Sequence"
            onClick={() => setEditing(blankActivity(mode, "sequence"))}
          />
          <NewButton
            label="+ Sort"
            onClick={() => setEditing(blankActivity(mode, "sort"))}
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.length === 0 && (
          <div className="col-span-full text-slate-500 italic text-center py-10">
            No activities yet. Click “New” above to add one.
          </div>
        )}
        {list.map((a) => (
          <motion.div
            key={a.id}
            layout
            className="card p-4 flex flex-col gap-2"
          >
            <div className="flex items-start gap-2">
              <span className="badge !bg-slate-100">{labelForType(a.type)}</span>
              <h3 className="font-display font-bold text-lg text-slate-800 flex-1">
                {a.title}
              </h3>
            </div>
            <p className="text-sm text-slate-600 line-clamp-2">{a.prompt}</p>
            <div className="text-xs text-slate-500">
              {a.tiles.length} tiles · {a.dropZones.length} zone
              {a.dropZones.length === 1 ? "" : "s"}
            </div>
            <div className="mt-2 flex gap-2">
              <button
                className="btn-secondary !px-3 !py-1.5 !text-sm"
                onClick={() => setEditing(a)}
              >
                Edit
              </button>
              <button
                className="btn-danger !px-3 !py-1.5 !text-sm"
                onClick={() => {
                  if (confirm(`Delete "${a.title}"?`)) onRemove(a.id);
                }}
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {editing && (
          <Editor
            key={editing.id}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSave={(a) => {
              onUpsert(a);
              setEditing(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function labelForType(t: ActivityType) {
  return t === "single-drop" ? "Single-drop" : t === "sequence" ? "Sequence" : "Sort";
}

function ModeTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl px-4 py-2 font-display font-bold transition
        ${active ? "bg-slate-800 text-white shadow-playful" : "bg-white/80 text-slate-700 shadow"}`}
    >
      {children}
    </button>
  );
}

function NewButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold px-3 py-2 text-sm shadow-playful"
    >
      {label}
    </button>
  );
}

// ----------------------------------------------------------------------------
// Editor
// ----------------------------------------------------------------------------

type Errors = string[];

function lines(s: string): string[] {
  return s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function Editor({
  initial,
  onCancel,
  onSave,
}: {
  initial: Activity;
  onCancel: () => void;
  onSave: (a: Activity) => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [prompt, setPrompt] = useState(initial.prompt);
  const [explanation, setExplanation] = useState(initial.explanation ?? "");

  // For single-drop: tiles textarea + correct answer field.
  const [tilesText, setTilesText] = useState(
    initial.tiles.map((t) => t.label).join("\n"),
  );
  const [correctAnswer, setCorrectAnswer] = useState(() => {
    if (initial.type !== "single-drop") return "";
    const z = initial.dropZones[0];
    if (!z?.correctTileIds.length) return "";
    return initial.tiles.find((t) => t.id === z.correctTileIds[0])?.label ?? "";
  });

  // For sequence: tiles textarea + correct order textarea.
  const [orderText, setOrderText] = useState(() => {
    if (initial.type !== "sequence") return "";
    return initial.dropZones
      .map(
        (z) =>
          initial.tiles.find((t) => t.id === z.correctTileIds[0])?.label ?? "",
      )
      .join("\n");
  });

  // For sort: tiles textarea + buckets list (name + comma-separated correct labels)
  type BucketRow = { id: string; name: string; correctCSV: string };
  const [buckets, setBuckets] = useState<BucketRow[]>(() => {
    if (initial.type !== "sort")
      return [
        { id: "b-" + newId(), name: "Group A", correctCSV: "" },
        { id: "b-" + newId(), name: "Group B", correctCSV: "" },
      ];
    return initial.dropZones.map((z) => ({
      id: z.id,
      name: z.label,
      correctCSV: z.correctTileIds
        .map((tid) => initial.tiles.find((t) => t.id === tid)?.label ?? "")
        .filter(Boolean)
        .join(", "),
    }));
  });

  const [errors, setErrors] = useState<Errors>([]);

  const build = (): { activity?: Activity; errors: Errors } => {
    const errs: Errors = [];
    if (!title.trim()) errs.push("Title is required.");
    if (!prompt.trim()) errs.push("Prompt is required.");

    const tileLabels = lines(tilesText);
    if (tileLabels.length === 0) errs.push("At least one tile is required.");

    // Build a label -> tileId map. Use stable ids based on a slug + index.
    const tiles: Tile[] = tileLabels.map((label, i) => ({
      id: `t-${i}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.random().toString(36).slice(2, 5)}`,
      label,
    }));
    const labelToTile = new Map<string, Tile>();
    for (const t of tiles) {
      // First occurrence wins on duplicate labels (the editor should warn).
      if (!labelToTile.has(t.label)) labelToTile.set(t.label, t);
    }

    let dropZones: DropZone[] = [];

    if (initial.type === "single-drop") {
      const ans = correctAnswer.trim();
      if (!ans) errs.push("Correct answer is required.");
      else if (!labelToTile.has(ans))
        errs.push("Correct answer must match one of the tiles exactly.");
      const correctIds = labelToTile.has(ans)
        ? [labelToTile.get(ans)!.id]
        : [];
      dropZones = [{ id: "blank", label: "?", correctTileIds: correctIds }];
    } else if (initial.type === "sequence") {
      const order = lines(orderText);
      if (order.length === 0) errs.push("Correct order is required.");
      const correctIds: (string | null)[] = order.map((label) => {
        const t = labelToTile.get(label);
        if (!t) errs.push(`“${label}” in the order is not in the tiles list.`);
        return t?.id ?? null;
      });
      dropZones = order.map((_, i) => ({
        id: `p${i}`,
        label: ordinal(i + 1),
        correctTileIds: correctIds[i] ? [correctIds[i] as string] : [],
      }));
    } else if (initial.type === "sort") {
      if (buckets.length === 0) errs.push("Add at least one bucket.");
      dropZones = buckets.map((b) => {
        const labels = b.correctCSV
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const ids = labels.map((label) => {
          const t = labelToTile.get(label);
          if (!t)
            errs.push(
              `Bucket “${b.name || "(unnamed)"}” lists “${label}”, which is not in the tiles.`,
            );
          return t?.id ?? "";
        });
        return {
          id: b.id,
          label: b.name.trim() || "Bucket",
          correctTileIds: ids.filter(Boolean),
        };
      });
      const totalCorrect = dropZones.reduce(
        (n, z) => n + z.correctTileIds.length,
        0,
      );
      if (totalCorrect === 0) errs.push("At least one bucket must have correct tiles.");
    }

    if (errs.length) return { errors: errs };

    return {
      errors: [],
      activity: {
        ...initial,
        title: title.trim(),
        prompt: prompt.trim(),
        explanation: explanation.trim() || undefined,
        tiles,
        dropZones,
      },
    };
  };

  const save = () => {
    const { activity, errors } = build();
    if (errors.length) {
      setErrors(errors);
      return;
    }
    if (activity) onSave(activity);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-6"
      onClick={onCancel}
    >
      <motion.div
        initial={{ y: 30, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 30, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="badge !bg-slate-100">
              {initial.mode === "math" ? "🧮 Math" : "📚 English"} ·{" "}
              {labelForType(initial.type)}
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-800">
              {initial.title === "New Activity" ||
              initial.title.startsWith("New ")
                ? "New activity"
                : "Edit activity"}
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Title</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Missing Number"
              />
            </div>
            <div>
              <label className="label">Prompt</label>
              <textarea
                className="input min-h-[64px]"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="What should the kid do?"
              />
            </div>

            <div>
              <label className="label">Tiles (one per line)</label>
              <textarea
                className="input font-mono min-h-[100px]"
                value={tilesText}
                onChange={(e) => setTilesText(e.target.value)}
                placeholder={"3\n4\n5\n6"}
              />
            </div>

            {initial.type === "single-drop" && (
              <div>
                <label className="label">Correct answer</label>
                <input
                  className="input"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="Must match a tile exactly"
                />
              </div>
            )}

            {initial.type === "sequence" && (
              <div>
                <label className="label">
                  Correct order (one tile label per line)
                </label>
                <textarea
                  className="input font-mono min-h-[100px]"
                  value={orderText}
                  onChange={(e) => setOrderText(e.target.value)}
                  placeholder={"The\ndog\nruns\nfast"}
                />
              </div>
            )}

            {initial.type === "sort" && (
              <div>
                <label className="label">Buckets</label>
                <div className="space-y-2">
                  {buckets.map((b, i) => (
                    <div
                      key={b.id}
                      className="flex flex-col sm:flex-row gap-2 rounded-xl bg-slate-50 p-2 border border-slate-200"
                    >
                      <input
                        className="input sm:w-40"
                        value={b.name}
                        onChange={(e) =>
                          setBuckets((bs) =>
                            bs.map((x, j) =>
                              j === i ? { ...x, name: e.target.value } : x,
                            ),
                          )
                        }
                        placeholder="Bucket name"
                      />
                      <input
                        className="input flex-1"
                        value={b.correctCSV}
                        onChange={(e) =>
                          setBuckets((bs) =>
                            bs.map((x, j) =>
                              j === i
                                ? { ...x, correctCSV: e.target.value }
                                : x,
                            ),
                          )
                        }
                        placeholder="Correct tiles (comma-separated)"
                      />
                      <button
                        className="rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 px-3 font-bold"
                        onClick={() =>
                          setBuckets((bs) => bs.filter((_, j) => j !== i))
                        }
                        type="button"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setBuckets((bs) => [
                        ...bs,
                        {
                          id: "b-" + newId(),
                          name: `Group ${String.fromCharCode(65 + bs.length)}`,
                          correctCSV: "",
                        },
                      ])
                    }
                    className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-sm font-bold"
                  >
                    + Add bucket
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="label">Explanation (optional)</label>
              <input
                className="input"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Shown when answered correctly"
              />
            </div>

            {errors.length > 0 && (
              <div className="rounded-xl bg-rose-100 border-2 border-rose-300 p-3 text-rose-800 text-sm">
                <div className="font-bold mb-1">Please fix:</div>
                <ul className="list-disc list-inside space-y-0.5">
                  {errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <button onClick={onCancel} className="btn-ghost">
                Cancel
              </button>
              <button onClick={save} className="btn-primary">
                💾 Save
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
