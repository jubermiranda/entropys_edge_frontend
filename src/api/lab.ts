import { http } from "./client";
import type { OreSummary } from "../engine/models/entities";

export interface UnpackResponse {
  status: string;
  inventory: {
    ores: Array<{ id: number; matrix_seed?: unknown }>;
  };
}

export interface InventoryResponse {
  inventory: {
    ores_amount: number;
    ores: Array<{ code: string; status: string }>;
  };
}

export interface InventoryItemResponse {
  ore: {
    name: string;
    status: string;
    matrix?: unknown;
    probability_matrix?: unknown;
  };
}

export interface AnalyzeResponse {
  status: string;
  ore: {
    name: string;
    status: string;
    probability_matrix?: unknown;
  };
}

export interface ProcessResponse {
  status: string;
  processed_count: number;
  inventory: {
    ores_amount: number;
    ores: Array<{ code: string; status: string }>;
  };
}

export async function unpackBatch(gameId: number, batchKey: string) {
  const response = await http.post("/lab/unpack", { game_id: gameId, batch_key: batchKey });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Não foi possível liberar o batch.");
  }
  return data as UnpackResponse;
}

export async function fetchInventory(gameId: number) {
  const response = await http.get(`/games/${gameId}/lab/inventory`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Não foi possível obter o inventário.");
  }
  return data as InventoryResponse;
}

export async function fetchInventoryItem(gameId: number, code: string) {
  const response = await http.get(`/games/${gameId}/lab/inventory/${code}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Amostra não encontrada.");
  }
  return data as InventoryItemResponse;
}

export async function analyzeOre(gameId: number, code: string) {
  const response = await http.get(`/games/${gameId}/lab/analyze/${code}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Não foi possível analisar a amostra.");
  }
  return data as AnalyzeResponse;
}

export async function processOre(gameId: number, code: string) {
  const response = await http.post(`/games/${gameId}/lab/process`, { code });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Não foi possível processar a amostra.");
  }
  return data as ProcessResponse;
}

export function mapInventoryToSummaries(payload: InventoryResponse): OreSummary[] {
  return (payload.inventory.ores || []).map(item => ({
    id: item.code,
    name: item.code,
    status: item.status as OreSummary["status"],
  }));
}
