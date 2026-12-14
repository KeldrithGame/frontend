import type { GameMap, Tile } from './map.ts';

export type PlayerState = {
  map: GameMap;
  tile: Tile;
  lastMove: {
    from: Tile;
    startedAt: number;
    durationMs: number;
  } | null;
};
