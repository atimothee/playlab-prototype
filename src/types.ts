export type ActivityMode = "math" | "english";

export type ActivityType = "single-drop" | "sequence" | "sort";

export type Tile = {
  id: string;
  label: string;
};

export type DropZone = {
  id: string;
  label: string;
  /**
   * For single-drop: one correct tile id.
   * For sequence: ordered list of correct tile ids (positions 0..n).
   * For sort: list of tile ids that belong in this bucket.
   */
  correctTileIds: string[];
};

export type Activity = {
  id: string;
  mode: ActivityMode;
  type: ActivityType;
  title: string;
  prompt: string;
  tiles: Tile[];
  dropZones: DropZone[];
  explanation?: string;
};

export type Screen = "home" | "math" | "english" | "manager";
