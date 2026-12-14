// Local movement logic, could be server-side later

import { maps, type GameMap, type Tile } from './map.ts';
import type { PlayerState } from './types.ts';

// Time required to move one tile
const MOVE_DURATION_MS = 150;

// Determine whether an entity can enter a tile
function isWalkable(map: GameMap, tile: Tile): boolean {
  return (
    tile.x >= 0 &&
    tile.x < map.width &&
    tile.y >= 0 &&
    tile.y < map.height &&
    map.rows[tile.y]?.[tile.x] === '.'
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
  if (!isWalkable(player.map, nextTile)) return player;

  // Use the same movement timing for regular steps and map transitions
  const timing = { startedAt: now, durationMs: MOVE_DURATION_MS };

  // Check whether the destination tile contains a gate
  const gate = player.map.connections.find(
    ({ tile }) => tile.x === nextTile.x && tile.y === nextTile.y,
  );

  if (gate) {
    // Find the connected map and its destination spawn point
    const map = maps.find(({ id }) => id === gate.targetMap);
    const spawn = map?.spawnpoints.find(({ id }) => id === gate.targetSpawn);

    // Reject the transition if the destination is missing or blocked
    if (!map || !spawn || !isWalkable(map, spawn.tile)) return player;

    // Place the player at the spawn point without animating between maps
    return {
      map,
      tile: spawn.tile,
      lastMove: { from: spawn.tile, ...timing },
    };
  }

  // Move the player to the destination tile on the current map
  return {
    map: player.map,
    tile: nextTile,
    lastMove: { from: player.tile, ...timing },
  };
}
