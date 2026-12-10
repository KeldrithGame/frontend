import type { Tile } from './map.ts';

export type PlayerState = {
  tile: Tile;
  lastMove: {
    from: Tile;
    startedAt: number;
    durationMs: number;
  } | null;
};
