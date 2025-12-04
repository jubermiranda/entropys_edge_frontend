import type { LocationName } from "./GameState";

export type OreStatus = "packed" | "raw" | "cataloged" | "processed" | "analyzed" | string;

export interface OreSummary {
  id: string;
  name?: string;
  status: OreStatus;
  matrix?: unknown;
  reportData?: unknown;
}

export interface BatchEntry {
  id: string;
  matrixSeed?: unknown;
}

export interface BatchSummary {
  key: string | null;
  ores: BatchEntry[];
}

export interface CharacterSummary {
  id?: string | number;
  name: string;
  location: LocationName;
  lines: string[];
}
