import type { Activity } from "./types";

/**
 * Helper to keep tile/zone ids stable & readable in the starter set.
 * Note: tile.label is what kids see; tile.id is the answer key.
 */
const tile = (id: string, label: string) => ({ id, label });

export const STARTER_ACTIVITIES: Activity[] = [
  // ---------------- MATH ----------------
  {
    id: "math-1",
    mode: "math",
    type: "single-drop",
    title: "Missing Number",
    prompt: "Make this true: 8 + __ = 13",
    tiles: [tile("3", "3"), tile("4", "4"), tile("5", "5"), tile("6", "6")],
    dropZones: [{ id: "blank", label: "?", correctTileIds: ["5"] }],
    explanation: "8 + 5 = 13",
  },
  {
    id: "math-2",
    mode: "math",
    type: "single-drop",
    title: "Subtraction Star",
    prompt: "Make this true: 10 − __ = 6",
    tiles: [tile("1", "1"), tile("2", "2"), tile("4", "4"), tile("5", "5")],
    dropZones: [{ id: "blank", label: "?", correctTileIds: ["4"] }],
    explanation: "10 − 4 = 6",
  },
  {
    id: "math-3",
    mode: "math",
    type: "sequence",
    title: "Build the Equation",
    prompt: "Arrange the tiles to make: four plus three equals seven",
    tiles: [
      tile("seven", "7"),
      tile("plus", "+"),
      tile("four", "4"),
      tile("equals", "="),
      tile("three", "3"),
    ],
    dropZones: [
      { id: "p0", label: "1st", correctTileIds: ["four"] },
      { id: "p1", label: "2nd", correctTileIds: ["plus"] },
      { id: "p2", label: "3rd", correctTileIds: ["three"] },
      { id: "p3", label: "4th", correctTileIds: ["equals"] },
      { id: "p4", label: "5th", correctTileIds: ["seven"] },
    ],
    explanation: "4 + 3 = 7",
  },
  {
    id: "math-4",
    mode: "math",
    type: "sort",
    title: "Even or Odd?",
    prompt: "Sort the numbers into even and odd.",
    tiles: [
      tile("n2", "2"),
      tile("n3", "3"),
      tile("n6", "6"),
      tile("n7", "7"),
      tile("n10", "10"),
      tile("n11", "11"),
    ],
    dropZones: [
      { id: "even", label: "Even", correctTileIds: ["n2", "n6", "n10"] },
      { id: "odd", label: "Odd", correctTileIds: ["n3", "n7", "n11"] },
    ],
    explanation: "Even numbers end in 0, 2, 4, 6, or 8.",
  },
  {
    id: "math-5",
    mode: "math",
    type: "sequence",
    title: "Smallest to Biggest",
    prompt: "Arrange these numbers from smallest to biggest.",
    tiles: [tile("12", "12"), tile("3", "3"), tile("20", "20"), tile("7", "7")],
    dropZones: [
      { id: "p0", label: "Smallest", correctTileIds: ["3"] },
      { id: "p1", label: "2nd", correctTileIds: ["7"] },
      { id: "p2", label: "3rd", correctTileIds: ["12"] },
      { id: "p3", label: "Biggest", correctTileIds: ["20"] },
    ],
    explanation: "3 < 7 < 12 < 20",
  },

  // ---------------- ENGLISH ----------------
  {
    id: "eng-1",
    mode: "english",
    type: "sequence",
    title: "Build a Sentence",
    prompt: "Put the words in the correct order.",
    tiles: [
      tile("dog", "dog"),
      tile("the", "The"),
      tile("runs", "runs"),
      tile("fast", "fast"),
    ],
    dropZones: [
      { id: "w0", label: "1st word", correctTileIds: ["the"] },
      { id: "w1", label: "2nd word", correctTileIds: ["dog"] },
      { id: "w2", label: "3rd word", correctTileIds: ["runs"] },
      { id: "w3", label: "4th word", correctTileIds: ["fast"] },
    ],
    explanation: "The dog runs fast.",
  },
  {
    id: "eng-2",
    mode: "english",
    type: "single-drop",
    title: "Missing Verb",
    prompt: "The bird __ in the sky.",
    tiles: [
      tile("swims", "swims"),
      tile("flies", "flies"),
      tile("reads", "reads"),
      tile("sleeps", "sleeps"),
    ],
    dropZones: [{ id: "blank", label: "verb", correctTileIds: ["flies"] }],
    explanation: "Birds fly in the sky.",
  },
  {
    id: "eng-3",
    mode: "english",
    type: "sort",
    title: "Word Buckets",
    prompt: "Sort the words into nouns, verbs, and adjectives.",
    tiles: [
      tile("cat", "cat"),
      tile("jump", "jump"),
      tile("blue", "blue"),
      tile("school", "school"),
      tile("run", "run"),
      tile("happy", "happy"),
    ],
    dropZones: [
      { id: "noun", label: "Nouns", correctTileIds: ["cat", "school"] },
      { id: "verb", label: "Verbs", correctTileIds: ["jump", "run"] },
      { id: "adj", label: "Adjectives", correctTileIds: ["blue", "happy"] },
    ],
    explanation:
      "Nouns name people/places/things, verbs are actions, adjectives describe.",
  },
  {
    id: "eng-4",
    mode: "english",
    type: "sequence",
    title: "Story Order",
    prompt: "Put the story events in order.",
    tiles: [
      tile("finally", "Finally, Mia went to school."),
      tile("first", "First, Mia woke up."),
      tile("then", "Then, she ate breakfast."),
    ],
    dropZones: [
      { id: "s0", label: "Beginning", correctTileIds: ["first"] },
      { id: "s1", label: "Middle", correctTileIds: ["then"] },
      { id: "s2", label: "End", correctTileIds: ["finally"] },
    ],
    explanation: "First → Then → Finally",
  },
  {
    id: "eng-5",
    mode: "english",
    type: "single-drop",
    title: "Choose the Adjective",
    prompt: "The __ sun was shining.",
    tiles: [
      tile("bright", "bright"),
      tile("run", "run"),
      tile("pencil", "pencil"),
      tile("quickly", "quickly"),
    ],
    dropZones: [{ id: "blank", label: "adjective", correctTileIds: ["bright"] }],
    explanation: "“Bright” describes the sun, so it’s an adjective.",
  },
];
