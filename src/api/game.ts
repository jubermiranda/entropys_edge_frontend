import { http } from "./client";
import type { LocationName } from "../engine/models/GameState";

export interface StartGameResponse {
  id: number;
  status?: string;
  current_location_id?: number;
}

export interface MineResponse {
  mine_status: "success" | "failed";
  ore_id?: string;
  batch_key?: string | null;
  batch_current_size?: number;
}

export interface IgniteResponse {
  outcome: "win" | "lose";
  fuel_probability?: number;
  waste_probability?: number;
}

export async function startGame(): Promise<StartGameResponse> {
  const response = await http.post("/start_game");
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.id) {
    throw new Error(data?.error || "Não foi possível iniciar o jogo.");
  }
  return data as StartGameResponse;
}

export async function gotoLocation(gameId: number, location: LocationName) {
  const response = await http.patch(`/games/${gameId}/goto`, { location_name: location.toLowerCase() });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Não foi possível mover para o destino.");
  }
  return data;
}

export async function mine(gameId: number): Promise<MineResponse> {
  const response = await http.post(`/games/${gameId}/mine`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Perfuração falhou.");
  }
  return data as MineResponse;
}

export async function ignite(gameId: number, code: string): Promise<IgniteResponse> {
  const response = await http.post(`/games/${gameId}/ignite`, { code });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || "Ignition failed.");
  }
  return data as IgniteResponse;
}
