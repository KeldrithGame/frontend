// Local movement logic, could be server-side later

import { map, terrainAt, type Tile } from './map.ts';
import type { PlayerState } from './types.ts';

// Time required to move one tile
const MOVE_DURATION_MS = 150;

// Determine whether an entity can enter a tile
function isWalkable(tile: Tile): boolean {
  return (
    tile.x >= 0 &&
    tile.x < map.width &&
    tile.y >= 0 &&
    tile.y < map.height &&
    terrainAt(tile) === '.'
  );
}

// Validate and execute a movement request
export function tryMove(player: PlayerState, delta: Tile, now: number): PlayerState {
  // Only allow single-tile movement in one direction
  const validDirection =
    (Math.abs(delta.x) === 1 && delta.y === 0) || (Math.abs(delta.y) === 1 && delta.x === 0);

  if (!validDirection) return player;

  // Reject movement if the previous movement is still in progress
  if (player.lastMove && now < player.lastMove.startedAt + player.lastMove.durationMs) {
    return player;
  }

  // Calculate the destination tile
  const nextTile = {
    x: player.tile.x + delta.x,
    y: player.tile.y + delta.y,
  };

  // Reject movement onto blocked tiles
  if (!isWalkable(nextTile)) return player;

  // Accept movement and return the updated player state
  return {
    tile: nextTile,
    lastMove: {
      from: player.tile,
      startedAt: now,
      durationMs: MOVE_DURATION_MS,
    },
  };
}
