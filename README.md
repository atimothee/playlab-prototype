# Build It! 🦊

A polished, client-side-only learning prototype where kids practice **Math** and **English** through drag-and-drop puzzles.

- React + TypeScript + Vite
- Tailwind CSS for styling
- Framer Motion animations
- @dnd-kit for drag & drop
- canvas-confetti for celebrations
- No backend, no auth, no database — content is stored in local React state and persisted to `localStorage`.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

The repo includes a `vercel.json` (framework = `vite`, SPA rewrites). Push to a Git repo and import it in Vercel — defaults will work, no extra setup needed.

## What's inside

- **Home** — pick Math Builder or English Builder, or open the Content Manager.
- **Activity Screen** — works through the puzzles in order, with a progress bar, score counter, and instant friendly feedback. Confetti on every correct answer.
- **Content Manager** — fully client-side editor for adding, editing, deleting activities, and resetting to starter content. Validates titles, prompts, tiles, and correct answers.

### Activity types

- `single-drop` — one blank, one correct tile.
- `sequence` — drag tiles into ordered slots.
- `sort` — drag tiles into category buckets.

### Files

- `src/types.ts` — type definitions.
- `src/starterContent.ts` — 5 Math + 5 English starter activities.
- `src/useActivities.ts` — local-state + localStorage activity store.
- `src/components/PuzzleBoard.tsx` — drag-and-drop puzzle engine.
- `src/components/Home.tsx`, `ActivityScreen.tsx`, `ContentManager.tsx` — main screens.
